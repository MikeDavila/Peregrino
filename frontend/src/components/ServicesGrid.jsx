import React from "react";

const services = [
  { title: "Cardiología", desc: "Diagnóstico y tratamiento del corazón" },
  { title: "Neurología", desc: "Sistema nervioso y cerebro" },
  { title: "Pediatría", desc: "Cuidado integral para niños" },
  { title: "Traumatología", desc: "Huesos y articulaciones" },
  { title: "Laboratorio", desc: "Análisis clínicos confiables" },
  { title: "Imagenología", desc: "Rayos X, TAC, RM y más" },
];

export default function ServicesGrid() {
  return (
    <section className="section-container" id="servicios" style={{ padding: "24px 16px" }}>
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>Servicios principales</h2>
        <p style={{ margin: "4px 0", color: "#475569" }}>Explora nuestras especialidades</p>
      </div>

      <div className="cards-grid">
        {services.map((s) => (
          <article className="card" key={s.title}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{s.title}</h3>
            <p style={{ margin: "6px 0 0 0", color: "#475569", fontSize: 14 }}>{s.desc}</p>
            <a href="#" style={{ marginTop: 12, display: "inline-block", color: "#1d4ed8" }}>
              Ver más →
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
