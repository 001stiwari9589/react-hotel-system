import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBed,
  FaCalendarCheck,
  FaDownload,
  FaEdit,
  FaEnvelope,
  FaFileInvoice,
  FaPlus,
  FaSearch,
  FaSignOutAlt,
  FaTrash,
} from "react-icons/fa";
import { useHotel } from "../context/HotelContext";
import { apiDelete, apiGet, apiPost, apiPut } from "../utils/api";

const EMPTY_ROOM = {
  name: "",
  category: "AC Room",
  price: 2500,
  capacity: 2,
  size: "350 sq ft",
  image: "/img/hotel-01.jpg",
  amenities: "King Bed, High-Speed Wi-Fi, Smart TV",
  description: "",
};

const Admin = () => {
  const { rooms, refreshRooms, formatPrice, adminUser, logoutAdmin, showToast } = useHotel();
  const navigate = useNavigate();

  const [tab, setTab] = useState("bookings");
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [roomForm, setRoomForm] = useState(EMPTY_ROOM);
  const [editingRoomId, setEditingRoomId] = useState(null);
  const [savingRoom, setSavingRoom] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  useEffect(() => {
    document.title = "Admin Dashboard | Smart Hotel & Suites";
    let active = true;
    apiGet("/api/bookings")
      .then((data) => {
        if (active) setBookings(data.bookings || []);
      })
      .catch((err) => {
        if (active) showToast(err.message || "Failed to load bookings.", "danger");
      })
      .finally(() => {
        if (active) setLoadingBookings(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status !== "Cancelled").length;
    const cancelled = bookings.filter((b) => b.status === "Cancelled").length;
    const revenue = bookings
      .filter((b) => b.status !== "Cancelled")
      .reduce((sum, b) => sum + (Number(b.totalBill) || 0), 0);
    const occupancy =
      rooms.length > 0 ? Math.min(100, Math.round((confirmed / Math.max(rooms.length, 1)) * 100)) : 0;
    return { total, confirmed, cancelled, revenue, occupancy };
  }, [bookings, rooms.length]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== "All" && (b.status || "Confirmed") !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        (b.id || "").toLowerCase().includes(q) ||
        (b.name || "").toLowerCase().includes(q) ||
        (b.email || "").toLowerCase().includes(q) ||
        (b.roomType || "").toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await apiPut(`/api/bookings/${id}`, { status: nextStatus });
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)));
      showToast(`Booking ${id} updated to ${nextStatus}.`, "success");
      if (nextStatus === "Cancelled" && res.emailSent) {
        showToast("Cancellation emails dispatched.", "info");
      }
    } catch (err) {
      if (err.status === 401) {
        logoutAdmin();
        navigate("/admin-login");
      }
      showToast(err.message || "Failed to update status.", "danger");
    }
  };

  const handleExportCsv = () => {
    const headers = ["Booking ID", "Guest Name", "Email", "Phone", "Room", "Check-In", "Check-Out", "Nights", "Guests", "Total (INR)", "Status"];
    const rows = filteredBookings.map((b) => [
      b.id,
      b.name,
      b.email,
      b.phone,
      b.roomType,
      b.checkIn,
      b.checkOut,
      b.numberOfNights || 1,
      b.guests || 1,
      b.totalBill || 0,
      b.status || "Confirmed",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hotel-bookings-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    setSavingRoom(true);
    try {
      const payload = {
        ...roomForm,
        price: Number(roomForm.price),
        capacity: Number(roomForm.capacity),
        amenities:
          typeof roomForm.amenities === "string"
            ? roomForm.amenities
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : roomForm.amenities,
      };

      if (editingRoomId) {
        await apiPut(`/api/rooms/${editingRoomId}`, payload);
        showToast("Room updated successfully.", "success");
      } else {
        await apiPost("/api/rooms", payload);
        showToast("New room added successfully.", "success");
      }
      setRoomForm(EMPTY_ROOM);
      setEditingRoomId(null);
      await refreshRooms();
    } catch (err) {
      showToast(err.message || "Failed to save room.", "danger");
    } finally {
      setSavingRoom(false);
    }
  };

  const handleEditRoom = (room) => {
    setEditingRoomId(room.id);
    setRoomForm({
      name: room.name,
      category: room.category,
      price: room.price,
      capacity: room.capacity || 2,
      size: room.size || "350 sq ft",
      image: room.image || "/img/hotel-01.jpg",
      amenities: Array.isArray(room.amenities) ? room.amenities.join(", ") : "",
      description: room.description || "",
    });
    setTab("rooms");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Delete this room?")) return;
    try {
      await apiDelete(`/api/rooms/${roomId}`);
      showToast("Room deleted.", "info");
      await refreshRooms();
    } catch (err) {
      showToast(err.message || "Failed to delete room.", "danger");
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      const res = await apiPost("/api/test-email", {});
      if (res.emailSent) {
        showToast(`Test email sent to ${res.adminEmail}!`, "success");
      } else {
        showToast(res.email?.error || "Email failed — check .env EMAIL_USER & EMAIL_PASS.", "warning");
      }
    } catch (err) {
      showToast(err.message || "Test email request failed.", "danger");
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100">
      <div className="container py-4">
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <span className="section-eyebrow">Management Console</span>
            <h1 className="display-6 fw-bold text-dark mb-0">
              Admin Dashboard <span className="fs-6 fw-normal text-muted">({adminUser || "admin"})</span>
            </h1>
          </div>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleTestEmail}
              disabled={testingEmail}
              className="btn btn-outline-navy btn-sm d-inline-flex align-items-center gap-2"
            >
              <FaEnvelope />
              <span>{testingEmail ? "Testing..." : "Test SMTP Email"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                navigate("/admin-login");
              }}
              className="btn btn-outline-danger btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-2"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <div className="luxury-card p-3 p-md-4">
              <div className="small text-muted mb-1">Total Bookings</div>
              <div className="fs-3 fw-bold text-dark">{stats.total}</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="luxury-card p-3 p-md-4">
              <div className="small text-muted mb-1">Active Revenue</div>
              <div className="fs-3 fw-bold text-gold">{formatPrice(stats.revenue)}</div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="luxury-card p-3 p-md-4">
              <div className="small text-muted mb-1">Confirmed / Cancelled</div>
              <div className="fs-3 fw-bold text-dark">
                <span className="text-success">{stats.confirmed}</span> /{" "}
                <span className="text-danger">{stats.cancelled}</span>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="luxury-card p-3 p-md-4">
              <div className="small text-muted mb-1">Suites &amp; Occupancy</div>
              <div className="fs-3 fw-bold text-dark">
                {rooms.length} <span className="fs-6 fw-normal text-muted">({stats.occupancy}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="d-flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
              tab === "bookings" ? "btn-gold" : "btn-outline-navy"
            }`}
          >
            <FaCalendarCheck /> Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("rooms")}
            className={`btn btn-sm d-inline-flex align-items-center gap-2 ${
              tab === "rooms" ? "btn-gold" : "btn-outline-navy"
            }`}
          >
            <FaBed /> Rooms &amp; Suites ({rooms.length})
          </button>
        </div>

        {/* Bookings Tab */}
        {tab === "bookings" && (
          <div className="luxury-card p-4">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
              <div className="d-flex flex-wrap gap-2 flex-grow-1">
                <div className="input-group input-group-sm" style={{ maxWidth: "280px" }}>
                  <span className="input-group-text bg-white">
                    <FaSearch className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search guest, ID, room..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  className="form-select form-select-sm w-auto"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Checked-In">Checked-In</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleExportCsv}
                className="btn btn-outline-navy btn-sm d-inline-flex align-items-center gap-2 align-self-start"
              >
                <FaDownload /> Export CSV
              </button>
            </div>

            {loadingBookings ? (
              <div className="text-center py-5 text-muted small">Loading bookings...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-5 text-muted small">No bookings match your filters.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle small mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Guest</th>
                      <th>Room</th>
                      <th>Dates</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th className="text-end">Bill</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td className="fw-bold">{b.id}</td>
                        <td>
                          <div className="fw-semibold">{b.name}</div>
                          <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {b.email} • {b.phone}
                          </div>
                        </td>
                        <td>{b.roomType}</td>
                        <td>
                          {b.checkIn} → {b.checkOut}
                        </td>
                        <td className="fw-bold">{formatPrice(b.totalBill)}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            style={{ minWidth: "130px" }}
                            value={b.status || "Confirmed"}
                            onChange={(e) => handleStatusChange(b.id, e.target.value)}
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Checked-In">Checked-In</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="text-end">
                          <Link
                            to="/bill"
                            state={b}
                            className="btn btn-sm btn-outline-secondary rounded-pill"
                            title="View Invoice"
                          >
                            <FaFileInvoice />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Rooms Tab */}
        {tab === "rooms" && (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="luxury-card p-4">
                <h5 className="font-serif-luxury fw-bold mb-3">
                  {editingRoomId ? "Edit Room / Suite" : "Add New Room / Suite"}
                </h5>
                <form onSubmit={handleSaveRoom} className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Room Name</label>
                    <input
                      type="text"
                      required
                      className="form-control form-control-sm"
                      value={roomForm.name}
                      onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                    />
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Category</label>
                      <input
                        type="text"
                        required
                        className="form-control form-control-sm"
                        value={roomForm.category}
                        onChange={(e) => setRoomForm({ ...roomForm, category: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Price / Night (INR)</label>
                      <input
                        type="number"
                        required
                        min={500}
                        className="form-control form-control-sm"
                        value={roomForm.price}
                        onChange={(e) => setRoomForm({ ...roomForm, price: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Max Guests</label>
                      <input
                        type="number"
                        required
                        min={1}
                        max={10}
                        className="form-control form-control-sm"
                        value={roomForm.capacity}
                        onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Size</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={roomForm.size}
                        onChange={(e) => setRoomForm({ ...roomForm, size: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Image URL</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="/img/hotel-01.jpg or https://..."
                      value={roomForm.image}
                      onChange={(e) => setRoomForm({ ...roomForm, image: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Amenities (comma-separated)</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={roomForm.amenities}
                      onChange={(e) => setRoomForm({ ...roomForm, amenities: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Description</label>
                    <textarea
                      rows="2"
                      className="form-control form-control-sm"
                      value={roomForm.description}
                      onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" disabled={savingRoom} className="btn btn-gold btn-sm flex-fill">
                      <FaPlus className="me-1" />
                      {savingRoom ? "Saving..." : editingRoomId ? "Update Room" : "Add Room"}
                    </button>
                    {editingRoomId && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                        onClick={() => {
                          setEditingRoomId(null);
                          setRoomForm(EMPTY_ROOM);
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="luxury-card p-4">
                <h5 className="font-serif-luxury fw-bold mb-3">Existing Rooms</h5>
                <div className="d-flex flex-column gap-3">
                  {rooms.map((room) => (
                    <div
                      key={room.id}
                      className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 rounded-3 border bg-white"
                    >
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={room.image || "/img/hotel-01.jpg"}
                          alt={room.name}
                          className="rounded-3 flex-shrink-0"
                          style={{ width: "72px", height: "56px", objectFit: "cover" }}
                        />
                        <div>
                          <div className="fw-bold text-dark">{room.name}</div>
                          <div className="small text-muted">
                            {room.category} • {formatPrice(room.price)}/night • Max {room.capacity || 2}
                          </div>
                        </div>
                      </div>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-navy"
                          onClick={() => handleEditRoom(room)}
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger rounded-pill"
                          onClick={() => handleDeleteRoom(room.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
