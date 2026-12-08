import { Navigate, useLocation } from "react-router-dom";
import { useHotel } from "../context/HotelContext";

const ProtectedRoute = ({ children }) => {
  const { isAdmin } = useHotel();
  const location = useLocation();

  if (!isAdmin) {
    return <Navigate to="/admin-login" replace state={{ from: location.pathname }} />;
  }

  return children;
};

export default ProtectedRoute;
