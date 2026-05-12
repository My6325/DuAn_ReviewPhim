import { Navigate, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

export default function ProtectedRoute({ children }) {
  const auth = useAuth();
  const location = useLocation();

  if (auth?.loading) {
    return <p className="muted">Checking session...</p>;
  }

  if (!auth?.isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
