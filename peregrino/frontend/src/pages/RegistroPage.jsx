import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import client from "../api/client";

export default function RegistroPage() {
  const [form, setForm] = useState({ nombre_completo: "", email: "", telefono: "", edad: "", password: "" });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  function actualizar(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      await client.post("/auth/registro/", { ...form, edad: form.edad ? Number(form.edad) : null });
      navigate("/login");
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(" ") : "No se pudo completar el registro.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display text-xl block text-center mb-8">
          Clínica Peregrino
        </Link>
        <div className="bg-white/60 border border-ink/10 rounded-2xl p-8">
          <h1 className="font-display text-2xl mb-1 text-center">Crear cuenta</h1>
          <p className="text-center text-sm text-ink/60 mb-6">
            Solo pedimos lo esencial. Nunca tu DPI ni datos de tarjeta.
          </p>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre completo</label>
              <input required value={form.nombre_completo}
                onChange={(e) => actualizar("nombre_completo", e.target.value)}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Correo electrónico</label>
              <input type="email" required value={form.email}
                onChange={(e) => actualizar("email", e.target.value)}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Teléfono</label>
                <input required value={form.telefono}
                  onChange={(e) => actualizar("telefono", e.target.value)}
                  className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Edad</label>
                <input type="number" min="0" value={form.edad}
                  onChange={(e) => actualizar("edad", e.target.value)}
                  className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Contraseña</label>
              <input type="password" required value={form.password}
                onChange={(e) => actualizar("password", e.target.value)}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            {error && <p className="text-sm text-clay">{error}</p>}
            <button type="submit" disabled={cargando}
              className="w-full py-2.5 rounded-full bg-ochre text-ink font-medium hover:bg-ochre-light transition disabled:opacity-60">
              {cargando ? "Creando cuenta..." : "Crear cuenta"}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-ink/60 mt-6">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-teal font-medium underline underline-offset-4">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
