import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaLock, FaUserShield } from "react-icons/fa";
import { useHotel } from "../context/HotelContext";

const AdminLogin = () => {
  const { isAdmin, loginAdmin, showToast } = useHotel();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Admin Login | Smart Hotel & Suites";
    if (isAdmin) {
      navigate("/admin", { replace: true });
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginAdmin(username.trim(), password);
      showToast("Welcome back, Admin.", "success");
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100 d-flex align-items-center">
      <div className="container" style={{ maxWidth: "440px" }}>
        <div className="luxury-card p-4 p-md-5">
          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle bg-navy text-gold mb-3"
              style={{ width: "56px", height: "56px" }}
            >
              <FaUserShield size={24} />
            </div>
            <h2 className="font-serif-luxury fw-bold text-dark mb-1">Admin Portal</h2>
            <p className="text-muted small mb-0">
              Sign in with your staff credentials configured on the server.
            </p>
          </div>

          {error && <div className="alert alert-danger small py-2">{error}</div>}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label className="form-label small fw-semibold">Username</label>
              <input
                type="text"
                required
                className="form-control"
                placeholder="Enter admin username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label small fw-semibold">Password</label>
              <input
                type="password"
                required
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-gold w-100 py-2 d-inline-flex align-items-center justify-content-center gap-2 mt-1"
            >
              <FaLock />
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
