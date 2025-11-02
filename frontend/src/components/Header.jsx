import React, { useState } from 'react';

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="header">
      <div className="container">
        <a href="/" className="logo">Sanatorio</a>

        <button
          className="menu-btn"
          aria-label="Abrir menú"
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          <span className="bar" />
          <span className="bar" />
          <span className="bar" />
        </button>

        <nav className={`nav ${open ? 'open' : ''}`} aria-label="Navegación principal">
          <a href="#servicios">Servicios</a>
          <a href="#sucursales">Sucursales</a>
          <a href="#medicos">Médicos</a>
          <a href="#blogs">Blogs</a>
          <a href="#contacto" className="btn">Contacto</a>
        </nav>
      </div>
    </header>
  );
}
