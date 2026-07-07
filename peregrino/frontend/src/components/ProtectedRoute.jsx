import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ rolPermitido, children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" replace />;
  if (rolPermitido && usuario.rol !== rolPermitido) {
    return <Navigate to={`/${usuario.rol}`} replace />;
  }
  return children;
}
