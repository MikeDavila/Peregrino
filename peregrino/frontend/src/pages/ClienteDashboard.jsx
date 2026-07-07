import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import ChatPanel from "../components/ChatPanel";
import client from "../api/client";

const ETIQUETAS_ESTADO = {
  pendiente_pago: "Pendiente de pago",
  pendiente: "Pendiente",
  respondida: "Respondida",
  finalizada: "Finalizada",
};

export default function ClienteDashboard() {
  const [tab, setTab] = useState("nueva");
  const [historial, setHistorial] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const [form, setForm] = useState({
    motivo: "", antecedentes: "", medicamentos_actuales: "", condiciones_preexistentes: "",
  });
  const [creando, setCreando] = useState(false);
  const [pago, setPago] = useState(null);

  async function cargarHistorial() {
    const { data } = await client.get("/consultas/mias/");
    setHistorial(data);
  }

  useEffect(() => {
    if (tab === "historial") cargarHistorial();
  }, [tab]);

  async function crearConsulta(e) {
    e.preventDefault();
    setCreando(true);
    setPago(null);
    try {
      const { data: consulta } = await client.post("/consultas/", form);
      const { data: pagoData } = await client.post(`/pagos/consultas/${consulta.id}/generar-link/`);
      setPago(pagoData);
      setForm({ motivo: "", antecedentes: "", medicamentos_actuales: "", condiciones_preexistentes: "" });
    } finally {
      setCreando(false);
    }
  }

  async function abrirConsulta(id) {
    const { data } = await client.get(`/consultas/${id}/`);
    setSeleccionada(data);
  }

  async function enviarMensaje(contenido) {
    setEnviando(true);
    try {
      await client.post(`/consultas/${seleccionada.id}/mensajes/`, { contenido });
      await abrirConsulta(seleccionada.id);
      await cargarHistorial();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <DashboardShell titulo="Mi panel de paciente">
      <div className="flex gap-2 mb-8">
        {["nueva", "historial"].map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSeleccionada(null); }}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              tab === t ? "bg-teal text-paper" : "bg-white/60 text-ink/70 hover:bg-white"
            }`}
          >
            {t === "nueva" ? "Realizar consulta" : "Mi historial"}
          </button>
        ))}
      </div>

      {tab === "nueva" && (
        <div className="grid md:grid-cols-2 gap-8">
          <form onSubmit={crearConsulta} className="rounded-2xl border border-ink/10 bg-white/60 p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">¿Qué sientes?</label>
              <textarea required rows={3} value={form.motivo}
                onChange={(e) => setForm({ ...form, motivo: e.target.value })}
                placeholder='Ej. "me duele el estómago desde hace dos días"'
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Antecedentes relevantes</label>
              <textarea rows={2} value={form.antecedentes}
                onChange={(e) => setForm({ ...form, antecedentes: e.target.value })}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Medicamentos actuales</label>
              <input value={form.medicamentos_actuales}
                onChange={(e) => setForm({ ...form, medicamentos_actuales: e.target.value })}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Condiciones preexistentes</label>
              <input value={form.condiciones_preexistentes}
                onChange={(e) => setForm({ ...form, condiciones_preexistentes: e.target.value })}
                className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal" />
            </div>
            <button type="submit" disabled={creando}
              className="w-full py-2.5 rounded-full bg-ochre text-ink font-medium hover:bg-ochre-light transition disabled:opacity-60">
              {creando ? "Enviando..." : "Continuar al pago (Q100.00)"}
            </button>
          </form>

          <div className="rounded-2xl border border-ink/10 bg-sage/60 p-6">
            <h3 className="font-display text-xl mb-3">Pago de la consulta</h3>
            {pago ? (
              <div className="space-y-3 text-sm">
                <p className="text-ink/70">
                  Tu consulta quedó registrada. Para enviarla al Dr. Quiñonez, completa el pago de{" "}
                  <strong>Q{pago.monto}</strong> en la página segura del proveedor de pagos.
                </p>
                <a
                  href={pago.url_checkout} target="_blank" rel="noreferrer"
                  className="inline-block px-5 py-2 rounded-full bg-teal text-paper font-medium hover:bg-teal-light transition"
                >
                  Ir a pagar →
                </a>
                <p className="text-xs text-ink/40 font-mono">Referencia: {pago.referencia_transaccion}</p>
                <p className="text-xs text-ink/40">
                  Nunca ingreses los datos de tu tarjeta en el sitio de la Clínica: se piden
                  únicamente en la página del proveedor de pagos.
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink/50">
                Al enviar el formulario generaremos el enlace de pago de Q100.00. Tu consulta
                llegará al Doctor apenas se confirme el pago.
              </p>
            )}
          </div>
        </div>
      )}

      {tab === "historial" && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-2">
            {historial.length === 0 && <p className="text-sm text-ink/50">Aún no tienes consultas.</p>}
            {historial.map((c) => (
              <button
                key={c.id} onClick={() => abrirConsulta(c.id)}
                className={`w-full text-left rounded-xl border px-4 py-3 transition ${
                  seleccionada?.id === c.id ? "border-teal bg-white" : "border-ink/10 bg-white/50 hover:bg-white"
                }`}
              >
                <p className="text-sm font-medium line-clamp-1">{c.motivo}</p>
                <p className="text-xs text-ink/50 mt-1">{ETIQUETAS_ESTADO[c.estado]}</p>
              </button>
            ))}
          </div>
          <div className="md:col-span-2">
            <ChatPanel
              consulta={seleccionada}
              rolPropio="cliente"
              onEnviarMensaje={enviarMensaje}
              enviando={enviando}
            />
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
