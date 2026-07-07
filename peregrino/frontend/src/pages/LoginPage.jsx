import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      const rol = await login(email, password);
      navigate(`/${rol}`);
    } catch {
      setError("Correo o contraseña incorrectos.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display text-xl block text-center mb-8">
          Clínica Peregrino
        </Link>
        <div className="bg-white/60 border border-ink/10 rounded-2xl p-8">
          <h1 className="font-display text-2xl mb-6 text-center">Iniciar sesión</h1>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Correo electrónico</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contraseña</label>
              <input
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>
            {error && <p className="text-sm text-clay">{error}</p>}
            <button
              type="submit" disabled={cargando}
              className="w-full py-2.5 rounded-full bg-teal text-paper font-medium hover:bg-teal-light transition disabled:opacity-60"
            >
              {cargando ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-ink/60 mt-6">
          ¿Aún no tienes cuenta?{" "}
          <Link to="/registro" className="text-teal font-medium underline underline-offset-4">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
