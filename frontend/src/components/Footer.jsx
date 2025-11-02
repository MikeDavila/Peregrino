import React from "react";

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid #e5e7eb", background: "#fff" }}>
      <div className="section-container" style={{ padding: "28px 16px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 16,
          }}
        >
          <div>
            <h4 style={{ margin: 0, fontWeight: 700 }}>Sanatorio</h4>
            <p style={{ margin: "8px 0", color: "#475569", fontSize: 14 }}>
              Cuidado integral, tecnología de punta y atención humana.
            </p>
          </div>

          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <div>
              <h5 style={{ margin: 0, fontWeight: 600 }}>Contacto</h5>
              <ul style={{ margin: "8px 0", padding: 0, listStyle: "none", fontSize: 14 }}>
                <li>Tel: (502) 1234-5678</li>
                <li>Emergencias: 1555</li>
                <li>correo@sanatorio.gt</li>
              </ul>
            </div>

            <div>
              <h5 style={{ margin: 0, fontWeight: 600 }}>Enlaces</h5>
              <ul style={{ margin: "8px 0", padding: 0, listStyle: "none", fontSize: 14 }}>
                <li><a href="#servicios">Servicios</a></li>
                <li><a href="#medicos">Médicos</a></li>
                <li><a href="#sucursales">Sucursales</a></li>
              </ul>
            </div>

            <div>
              <h5 style={{ margin: 0, fontWeight: 600 }}>Legal</h5>
              <ul style={{ margin: "8px 0", padding: 0, listStyle: "none", fontSize: 14 }}>
                <li><a href="#privacidad">Privacidad</a></li>
                <li><a href="#terminos">Términos de uso</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16, fontSize: 12, color: "#64748b" }}>
          © {new Date().getFullYear()} Sanatorio. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
