import React from "react";
import { useNavigate } from "react-router-dom";

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="full-bleed" style={{ position: "relative" }}>
      <img
        src="https://picsum.photos/2000/700?random=1"
        alt="Sanatorio"
        style={{
          width: "100%",
          height: "60vh",
          minHeight: 420,
          objectFit: "cover",
          display: "block",
        }}
      />

      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }} />

      <div
        className="section-container"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          color: "white",
        }}
      >
        <div style={{ maxWidth: 720 }}>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)", lineHeight: 1.1, fontWeight: 800 }}>
            Liderando la innovación para alcanzar tu salud
          </h1>
          <p style={{ marginTop: 12, opacity: 0.95 }}>
            Atención integral, personalizada y de alta calidad.
          </p>
          <button
            onClick={() => navigate("/login")}
            style={{
              marginTop: 20,
              padding: "12px 20px",
              borderRadius: 9999,
              background: "#2563eb",
              color: "#fff",
              border: "none",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Haz tu consulta
          </button>
        </div>
      </div>
    </section>
  );
}
