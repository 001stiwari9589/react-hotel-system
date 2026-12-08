import { useEffect } from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  useEffect(() => {
    document.title = "404 Page Not Found | Smart Hotel & Suites";
  }, []);

  return (
    <div style={{ paddingTop: "96px" }} className="pb-5 bg-ivory min-vh-100 d-flex align-items-center">
      <div className="container text-center py-5" style={{ maxWidth: "560px" }}>
        <div className="font-serif-luxury display-1 fw-bold text-gold mb-2">404</div>
        <h1 className="font-serif-luxury h2 fw-bold text-dark mb-3">Page Not Found</h1>
        <p className="text-muted mb-4">
          The suite or page you are looking for does not exist or may have been moved.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/" className="btn btn-gold">
            Return Home
          </Link>
          <Link to="/rooms" className="btn btn-outline-navy">
            Browse Rooms
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
