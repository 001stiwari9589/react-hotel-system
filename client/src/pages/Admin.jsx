import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCheck,
  FaEnvelopeOpenText,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaSignOutAlt,
  FaSync,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import { API_URL } from "../utils/api";

const TOKEN_KEY = "smarthotel_admin_token";

const STATUS_BADGE = {
  Pending: "bg-amber-100 text-amber-800 border-amber-200",
  Confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Rejected: "bg-red-100 text-red-700 border-red-200",
  Cancelled: "bg-slate-200 text-slate-700 border-slate-300",
};

const Admin = () => {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionMsg, setActionMsg] = useState("");
  const [busyCode, setBusyCode] = useState("");
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const [tab, setTab] = useState("bookings");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    document.title = "Admin Panel | SmartHotel Grand Suites";
  }, []);

  const fetchData = useCallback(async (activeToken) => {
    if (!activeToken) return;
    setLoadingData(true);
    try {
      const res = await fetch(`${API_URL}/api/admin`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken("");
        return;
      }
      if (!res.ok) throw new Error(data.error || "Unable to load admin data.");
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      setContacts(Array.isArray(data.contacts) ? data.contacts : []);
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch(`${API_URL}/api/admin`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!active) return;
        if (res.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken("");
          return;
        }
        if (!res.ok) throw new Error(data.error || "Unable to load admin data.");
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
        setContacts(Array.isArray(data.contacts) ? data.contacts : []);
      })
      .catch((err) => {
        if (active) setActionMsg(err.message);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!username.trim() || !password) {
      return setLoginError("Please enter both username and password.");
    }
    setLoggingIn(true);
    try {
      const res = await fetch(`${API_URL}/api/admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return setLoginError(data.error || "Invalid credentials.");
      }
      sessionStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setPassword("");
    } catch {
      setLoginError("Unable to reach server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
    setBookings([]);
    setContacts([]);
  };

  const handleBookingAction = async (code, action) => {
    setBusyCode(code);
    setActionMsg("");
    try {
      const method = action === "delete" ? "DELETE" : "PATCH";
      const res = await fetch(`${API_URL}/api/admin`, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed.");

      if (action === "delete") {
        setBookings((prev) => prev.filter((b) => b.code !== code));
        setActionMsg(`Booking ${code} deleted and room freed.`);
      } else {
        setBookings((prev) =>
          prev.map((b) => (b.code === code ? { ...b, status: data.booking.status } : b))
        );
        setActionMsg(`Booking ${code} marked as ${data.booking.status}.`);
      }
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setBusyCode("");
    }
  };

  const handleClearAll = async () => {
    setBusyCode("ALL");
    setActionMsg("");
    try {
      const res = await fetch(`${API_URL}/api/admin`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "clear_all" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to clear bookings.");
      setBookings((prev) =>
        prev.map((b) =>
          b.status === "Pending" || b.status === "Confirmed" ? { ...b, status: "Cancelled" } : b
        )
      );
      setConfirmClearAll(false);
      setActionMsg(`Cancelled ${data.deleted} active booking(s). All rooms are now free!`);
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setBusyCode("");
    }
  };

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const confirmed = bookings.filter((b) => b.status === "Confirmed").length;
    const revenue = bookings
      .filter((b) => b.status === "Confirmed")
      .reduce((sum, b) => sum + Number(b.total || 0), 0);
    return { total: bookings.length, pending, confirmed, revenue };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(b.code || "").toLowerCase().includes(q) ||
        String(b.name || "").toLowerCase().includes(q) ||
        String(b.phone || "").toLowerCase().includes(q) ||
        String(b.roomName || "").toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, search]);

  if (!token) {
    return (
      <div className="py-14 max-w-md mx-auto px-4 min-h-[75vh] flex items-center">
        <form
          onSubmit={handleLogin}
          noValidate
          className="w-full bg-white rounded-2xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-5"
        >
          <div className="text-center">
            <span className="inline-flex w-12 h-12 rounded-full bg-[#0b132b] text-[#eab308] items-center justify-center mb-3">
              <FaLock size={18} />
            </span>
            <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#0b132b]">
              Admin Panel Login
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage room bookings, approvals, and guest enquiries.
            </p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm p-3 rounded-xl">
              {loginError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#eab308]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#eab308]"
              />
              <button
                type="button"
                aria-label="Toggle password"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#0b132b] cursor-pointer"
              >
                {showPass ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full bg-[#eab308] hover:bg-[#ca8a04] disabled:opacity-60 text-[#0b132b] font-bold py-3 rounded-full transition-colors cursor-pointer"
          >
            {loggingIn ? "Signing In..." : "Sign In to Admin Panel"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[78vh]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#a68216]">
            Management Console
          </span>
          <h1 className="font-serif-luxury text-3xl font-bold text-[#0b132b]">
            SmartHotel Admin Panel
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fetchData(token)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-300 bg-white text-xs font-semibold text-[#0b132b] hover:bg-slate-50 cursor-pointer"
          >
            <FaSync className={loadingData ? "animate-spin" : ""} /> Refresh
          </button>

          {!confirmClearAll ? (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              disabled={bookings.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
            >
              <FaTrash size={11} /> Free All Rooms
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-1.5 rounded-full">
              <span className="text-xs font-semibold text-red-700">Cancel all active bookings?</span>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={busyCode === "ALL"}
                className="px-2.5 py-1 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                {busyCode === "ALL" ? "..." : "Yes"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                No
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0b132b] text-white text-xs font-semibold hover:bg-[#1a2548] cursor-pointer"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="text-xs font-semibold text-slate-500">Total Bookings</div>
          <div className="text-2xl font-bold text-[#0b132b] mt-1">{stats.total}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs">
          <div className="text-xs font-semibold text-amber-700">Pending Approval</div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{stats.pending}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs">
          <div className="text-xs font-semibold text-emerald-700">Confirmed Stays</div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{stats.confirmed}</div>
        </div>
        <div className="bg-[#0b132b] rounded-2xl p-4 text-white shadow-xs">
          <div className="text-xs font-semibold text-slate-300">Confirmed Revenue</div>
          <div className="text-2xl font-bold text-[#eab308] mt-1">
            ₹{stats.revenue.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      {actionMsg && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-sm flex items-center justify-between">
          <span>{actionMsg}</span>
          <button
            type="button"
            onClick={() => setActionMsg("")}
            className="text-xs font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
            tab === "bookings"
              ? "bg-[#0b132b] text-[#eab308]"
              : "bg-white border border-slate-200 text-slate-700"
          }`}
        >
          Bookings ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("contacts")}
          className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
            tab === "contacts"
              ? "bg-[#0b132b] text-[#eab308]"
              : "bg-white border border-slate-200 text-slate-700"
          }`}
        >
          <FaEnvelopeOpenText size={12} /> Enquiries ({contacts.length})
        </button>
      </div>

      {tab === "bookings" ? (
        <>
          <div className="flex flex-col sm:flex-row gap-3 justify-between mb-4">
            <div className="flex flex-wrap gap-1.5">
              {["All", "Pending", "Confirmed", "Rejected", "Cancelled"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                    statusFilter === st
                      ? "bg-[#eab308] text-[#0b132b]"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, name, phone, room..."
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-[#eab308]"
            />
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-sm text-slate-500">
              No bookings found.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <div
                  key={b.code}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[#0b132b]">{b.code}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          STATUS_BADGE[b.status] || STATUS_BADGE.Pending
                        }`}
                      >
                        {b.status}
                      </span>
                      <span className="text-xs font-semibold text-[#a68216]">{b.roomName}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {b.name} • <span className="text-slate-600 font-normal">{b.phone}</span> •{" "}
                      <span className="text-slate-600 font-normal">{b.email}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {b.checkIn} → {b.checkOut} ({b.nights} night{b.nights > 1 ? "s" : ""}, {b.guests} guest
                      {b.guests > 1 ? "s" : ""}) •{" "}
                      <strong className="text-[#0b132b]">₹{Number(b.total).toLocaleString("en-IN")}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.status !== "Confirmed" && (
                      <button
                        type="button"
                        disabled={busyCode === b.code}
                        onClick={() => handleBookingAction(b.code, "confirm")}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <FaCheck size={11} /> Confirm
                      </button>
                    )}
                    {b.status !== "Rejected" && (
                      <button
                        type="button"
                        disabled={busyCode === b.code}
                        onClick={() => handleBookingAction(b.code, "reject")}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <FaTimes size={11} /> Reject
                      </button>
                    )}
                    {b.status !== "Cancelled" && (
                      <button
                        type="button"
                        disabled={busyCode === b.code}
                        onClick={() => handleBookingAction(b.code, "cancel")}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyCode === b.code}
                      onClick={() => handleBookingAction(b.code, "delete")}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      <FaTrash size={11} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : contacts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-sm text-slate-500">
          No contact enquiries yet.
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((c, idx) => (
            <div
              key={c._id || c.id || idx}
              className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-sm text-[#0b132b]">
                  {c.name} • <span className="text-[#a68216]">{c.subject}</span>
                </div>
                <div className="text-xs text-slate-500">
                  {c.phone} {c.email ? `• ${c.email}` : ""}
                </div>
              </div>
              <p className="text-sm text-slate-700">{c.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Admin;
