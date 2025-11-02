import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute({ children, allowedRoles = ["paciente", "doctor"] }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 20 }}>Cargando…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}
