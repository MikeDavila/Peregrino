import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ETIQUETAS_ROL = {
  cliente: "Cliente",
  doctor: "Doctor",
  administrador: "Administrador",
};

export default function DashboardShell({ titulo, acciones, children }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-ink/10 bg-teal text-paper">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-xl tracking-tight">Clínica Peregrino</span>
            <span className="font-mono text-xs uppercase tracking-wider text-paper/60">
              {ETIQUETAS_ROL[usuario?.rol] || ""}
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-paper/80">{usuario?.nombre}</span>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="rounded-full border border-paper/30 px-3 py-1 hover:bg-paper/10 transition"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl text-ink">{titulo}</h1>
          {acciones}
        </div>
        {children}
      </main>
    </div>
  );
}
