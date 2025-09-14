// src/ProtectedAdminRoute.jsx
import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './AuthContext'; // you should already have this

export default function ProtectedAdmin() {
  const { userAuth, loadingAuth } = useContext(AuthContext);

  if (loadingAuth) return <p>Loading...</p>; // optional while user state loads
  if (!userAuth || userAuth.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return <Outlet />; // renders nested admin routes if authorized
}
