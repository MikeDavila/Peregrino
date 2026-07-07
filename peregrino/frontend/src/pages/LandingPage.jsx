import { Link } from "react-router-dom";

const PASOS = [
  { titulo: "Regístrate", detalle: "Nombre, edad, teléfono y correo. Nunca pedimos DPI ni datos de tarjeta." },
  { titulo: "Cuéntanos qué sientes", detalle: "Describe tu motivo de consulta y adjunta fotos o estudios si aplica." },
  { titulo: "Paga Q100.00", detalle: "A través de un enlace de pago seguro. Tu tarjeta nunca toca nuestros servidores." },
  { titulo: "Recibe respuesta", detalle: "El Dr. Quiñonez revisa tu caso y te responde por chat, con indicaciones o receta." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top bar */}
      <header className="mx-auto max-w-6xl px-6 py-6 flex items-center justify-between">
        <span className="font-display text-2xl tracking-tight">Clínica Peregrino</span>
        <nav className="flex items-center gap-3 text-sm font-medium">
          <Link to="/login" className="px-4 py-2 rounded-full hover:bg-ink/5 transition">
            Iniciar sesión
          </Link>
          <Link
            to="/registro"
            className="px-4 py-2 rounded-full bg-teal text-paper hover:bg-teal-light transition"
          >
            Registrarse
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-10 pb-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-clay mb-4">
            Consultorio físico · Ahora también en línea
          </p>
          <h1 className="font-display text-5xl md:text-6xl leading-[1.05] mb-6">
            Tu consulta con el <span className="italic text-teal">Dr. Ángel Quiñonez</span>,
            sin salir de casa.
          </h1>
          <p className="text-lg text-ink/70 mb-8 max-w-md">
            Describe tus síntomas por escrito, adjunta lo que necesites y recibe una
            respuesta médica segura y confidencial. Q100.00 por consulta.
          </p>
          <div className="flex items-center gap-4">
            <Link
              to="/registro"
              className="px-6 py-3 rounded-full bg-ochre text-ink font-semibold hover:bg-ochre-light transition"
            >
              Realizar consulta
            </Link>
            <a href="#como-funciona" className="text-sm underline underline-offset-4 text-ink/60">
              Ver cómo funciona
            </a>
          </div>
        </div>
        <div className="rounded-2xl bg-sage aspect-[4/3] flex items-center justify-center border border-ink/10">
          <span className="font-mono text-xs text-ink/40 px-8 text-center">
            [ fotografía del consultorio físico de la Clínica Peregrino ]
          </span>
        </div>
      </section>

      {/* El camino — signature element: el flujo real de la sección 2 de la propuesta */}
      <section id="como-funciona" className="bg-teal text-paper py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-3xl mb-2">El camino de tu consulta</h2>
          <p className="text-paper/60 mb-14 max-w-xl">
            Cuatro pasos, del formulario a la receta.
          </p>

          <div className="relative">
            <svg
              className="hidden md:block absolute top-6 left-0 w-full h-2"
              viewBox="0 0 1000 10"
              preserveAspectRatio="none"
            >
              <line
                x1="60" y1="5" x2="940" y2="5"
                stroke="currentColor" strokeWidth="2"
                className="trail-line text-ochre/70"
              />
            </svg>
            <div className="grid md:grid-cols-4 gap-10 relative">
              {PASOS.map((paso, i) => (
                <div key={paso.titulo} className="relative">
                  <div className="w-12 h-12 rounded-full bg-ochre text-ink font-display text-lg flex items-center justify-center mb-5 relative z-10">
                    {i + 1}
                  </div>
                  <h3 className="font-display text-xl mb-2">{paso.titulo}</h3>
                  <p className="text-paper/70 text-sm leading-relaxed">{paso.detalle}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Doctor + ubicación */}
      <section className="mx-auto max-w-6xl px-6 py-20 grid md:grid-cols-2 gap-16">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-clay mb-3">Tu médico</p>
          <h2 className="font-display text-3xl mb-4">Dr. Ángel Quiñonez</h2>
          <p className="text-ink/70 leading-relaxed mb-4">
            Atención médica general por consulta escrita, con seguimiento personalizado
            y respuesta dentro del horario de atención del consultorio.
          </p>
          <dl className="text-sm space-y-2 text-ink/70">
            <div className="flex gap-2"><dt className="font-medium text-ink">Costo por consulta:</dt><dd>Q100.00</dd></div>
            <div className="flex gap-2"><dt className="font-medium text-ink">Tiempo estimado de respuesta:</dt><dd>Dentro del horario de atención</dd></div>
          </dl>
        </div>
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-clay mb-3">Ubicación</p>
          <h2 className="font-display text-3xl mb-4">Consultorio físico</h2>
          <div className="rounded-xl bg-sage border border-ink/10 aspect-video flex items-center justify-center">
            <span className="font-mono text-xs text-ink/40">[ mapa embebido ]</span>
          </div>
        </div>
      </section>

      <footer className="border-t border-ink/10 py-10">
        <div className="mx-auto max-w-6xl px-6 flex flex-wrap items-center justify-between gap-4 text-sm text-ink/60">
          <span>© Clínica Peregrino — Dr. Ángel Quiñonez</span>
          <span>Tus datos médicos y de pago se manejan de forma cifrada y confidencial.</span>
        </div>
      </footer>
    </div>
  );
}
