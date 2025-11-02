import React, { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [tab, setTab] = useState("login"); // "login" | "registro"
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [nombre, setNombre] = useState("");

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const onSubmitLogin = (e) => {
    e.preventDefault();
    const u = login(email || "demo@correo.com", pass || "");
    // Si pass === "Doctor" => role doctor
    if (u.role === "doctor") navigate("/doctor");
    else navigate("/dashboard");
  };

  const onSubmitRegistro = (e) => {
    e.preventDefault();
    const u = register({ nombre: nombre || "Paciente Nuevo", email: email || "nuevo@correo.com", password: pass || "" });
    // Por ahora registro => paciente:
    navigate("/dashboard");
  };

  return (
    <div className="section-container" style={{ padding: "32px 16px", maxWidth: 520 }}>
      <h1 style={{ marginBottom: 12 }}>Bienvenido</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          onClick={() => setTab("login")}
          style={{
            padding: "8px 12px",
            borderRadius: 10,
            border: "1px solid #e5e7eb",
            background: tab === "login" ? "#2563eb" : "#fff",
            color: tab === "login" ? "#fff" : "#0f172a",
            cursor: "pointer",
          }}
        >
          Iniciar sesión
        </button>
        <button
          onClick={() => setTab("registro")}
          style={{
            padding: "8px 12px",
            borderRadius: 10,
            border: "1px solid #e5e7eb",
            background: tab === "registro" ? "#2563eb" : "#fff",
            color: tab === "registro" ? "#fff" : "#0f172a",
            cursor: "pointer",
          }}
        >
          Registrarse
        </button>
      </div>

      {tab === "login" ? (
        <form onSubmit={onSubmitLogin} style={{ display: "grid", gap: 10 }}>
          <label>
            Correo
            <input
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              placeholder='Escribe "Doctor" para vista Doctor'
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}
            />
          </label>
          <button
            type="submit"
            style={{ marginTop: 8, padding: "10px 16px", borderRadius: 8, background: "#2563eb", color: "#fff", border: 0 }}
          >
            Entrar
          </button>
          <div style={{ fontSize: 12, color: "#475569" }}>
            Consejo: si pones la contraseña <strong>Doctor</strong>, irás al panel del doctor.
          </div>
        </form>
      ) : (
        <form onSubmit={onSubmitRegistro} style={{ display: "grid", gap: 10 }}>
          <label>
            Nombre
            <input
              placeholder="Tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}
            />
          </label>
          <label>
            Correo
            <input
              type="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              placeholder="Crea una contraseña"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #e5e7eb" }}
            />
          </label>
          <button
            type="submit"
            style={{ marginTop: 8, padding: "10px 16px", borderRadius: 8, background: "#2563eb", color: "#fff", border: 0 }}
          >
            Crear cuenta
          </button>
          <div style={{ fontSize: 12, color: "#475569" }}>
            El registro crea una cuenta de <strong>paciente</strong> (demo).
          </div>
        </form>
      )}
    </div>
  );
}
