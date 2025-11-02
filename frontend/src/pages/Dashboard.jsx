// src/pages/Dashboard.jsx
import React from "react";
import { useAuth } from "../auth/AuthContext";
import { Navigate } from "react-router-dom";
import ChatWidget from "../components/ChatWidget.jsx";

// Datos demo
const citas = [
  { id: "c1", fecha: "2025-09-10 10:30", especialidad: "Cardiología", medico: "Dra. Ana López", sucursal: "Zona 10", estado: "Confirmada" },
  { id: "c2", fecha: "2025-09-22 08:00", especialidad: "Laboratorio", medico: "—", sucursal: "Carretera a El Salvador", estado: "Pendiente" },
];
const alergias = ["Penicilina", "Polen"];
const medicamentos = [
  { nombre: "Atorvastatina 20mg", frecuencia: "1/día", desde: "2025-05-01" },
  { nombre: "Metformina 850mg", frecuencia: "2/día", desde: "2024-11-10" },
];
const resultados = [
  { tipo: "Hemograma", fecha: "2025-08-21", estado: "Listo", enlace: "#" },
  { tipo: "Glucosa en ayunas", fecha: "2025-07-14", estado: "Listo", enlace: "#" },
];

export default function Dashboard() {
  const { user, logout } = useAuth();

  // Si entra un doctor por error, manda a /doctor
  if (user?.role === "doctor") return <Navigate to="/doctor" replace />;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", minHeight: "calc(100dvh - 64px)" }}>
      {/* Sidebar del paciente */}
      <aside style={{ borderRight: "1px solid #e5e7eb", padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Mi cuenta</div>
        <nav style={{ display: "grid", gap: 8 }}>
          <a href="#resumen">Resumen</a>
          <a href="#citas">Citas</a>
          <a href="#medicacion">Medicación</a>
          <a href="#resultados">Resultados</a>
          <a href="#perfil">Perfil</a>
        </nav>
        <button
          onClick={logout}
          style={{ marginTop: 16, padding: "8px 12px", borderRadius: 8, background: "#e11d48", color: "#fff", border: 0 }}
        >
          Cerrar sesión
        </button>
      </aside>

      {/* Contenido del paciente */}
      <section style={{ padding: 16 }}>
        <div id="resumen" className="section-container" style={{ padding: "16px 0" }}>
          <h1 style={{ marginTop: 0 }}>Hola, {user?.nombre}</h1>
          <p style={{ color: "#475569" }}>Aquí tienes un resumen de tu información médica.</p>

          <div className="cards-grid" style={{ marginTop: 12 }}>
            <article className="card">
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Próxima cita</h3>
              <p style={{ margin: "6px 0 0 0", color: "#475569", fontSize: 14 }}>
                {citas[0].fecha} — {citas[0].especialidad} ({citas[0].estado})
              </p>
            </article>
            <article className="card">
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Seguro</h3>
              <p style={{ margin: "6px 0 0 0", color: "#475569", fontSize: 14 }}>{user?.seguro}</p>
            </article>
            <article className="card">
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Tipo de sangre</h3>
              <p style={{ margin: "6px 0 0 0", color: "#475569", fontSize: 14 }}>{user?.tipoSangre}</p>
            </article>
          </div>
        </div>

        <div id="citas" className="section-container" style={{ padding: "16px 0" }}>
          <h2 style={{ margin: "8px 0" }}>Mis Citas</h2>
          <div className="cards-grid">
            {citas.map(c => (
              <article className="card" key={c.id}>
                <div style={{ fontWeight: 600 }}>{c.fecha}</div>
                <div style={{ color: "#475569", fontSize: 14 }}>{c.especialidad} — {c.medico}</div>
                <div style={{ fontSize: 14 }}>Sucursal: {c.sucursal}</div>
                <div style={{ fontSize: 12, color: c.estado === "Confirmada" ? "#16a34a" : "#a16207" }}>{c.estado}</div>
                <div style={{ marginTop: 8 }}>
                  <button style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #e5e7eb" }}>Reprogramar</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div id="medicacion" className="section-container" style={{ padding: "16px 0" }}>
          <h2 style={{ margin: "8px 0" }}>Medicación</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {medicamentos.map((m, i) => (
              <li key={i} className="card" style={{ marginBottom: 8 }}>
                <div style={{ fontWeight: 600 }}>{m.nombre}</div>
                <div style={{ fontSize: 14, color: "#475569" }}>Frecuencia: {m.frecuencia}</div>
                <div style={{ fontSize: 12 }}>Desde: {m.desde}</div>
              </li>
            ))}
          </ul>
        </div>

        <div id="resultados" className="section-container" style={{ padding: "16px 0" }}>
          <h2 style={{ margin: "8px 0" }}>Resultados de Laboratorio</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {resultados.map((r, i) => (
              <li key={i} className="card" style={{ marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{r.tipo}</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>{r.fecha}</div>
                </div>
                <a href={r.enlace} style={{ color: "#1d4ed8" }}>Ver PDF</a>
              </li>
            ))}
          </ul>
        </div>

        <div id="perfil" className="section-container" style={{ padding: "16px 0" }}>
          <h2 style={{ margin: "8px 0" }}>Perfil</h2>
          <div className="card">
            <div><strong>Nombre: </strong>{user?.nombre}</div>
            <div><strong>Email: </strong>{user?.email}</div>
            <div><strong>Seguro: </strong>{user?.seguro}</div>
            <div><strong>Tipo de sangre: </strong>{user?.tipoSangre}</div>
            <div><strong>Alergias: </strong>{alergias.join(", ")}</div>
          </div>
        </div>
      </section>

      {/* 👇 Burbuja solo para PACIENTE */}
      {user?.role === "paciente" && <ChatWidget />}
    </div>
  );
}
