// auth-guards.jsx
import { useContext } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "./AuthContext";

export function ProtectedCustomer({ children }) {
  const { isAuthed, loadingAuth } = useContext(AuthContext);
  const location = useLocation();
  if (loadingAuth) return null; // or a spinner
  if (!isAuthed) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return children;
}

// Keeps logged-in users out of /login and /signup
export function PublicOnly({ children }) {
  const { isAuthed, loadingAuth } = useContext(AuthContext);
  const location = useLocation();
  if (loadingAuth) return null;
  if (isAuthed) {
    const params = new URLSearchParams(location.search);
    const next = params.get("next");
    return <Navigate to={next || "/profile"} replace />;
  }
  return children;
}