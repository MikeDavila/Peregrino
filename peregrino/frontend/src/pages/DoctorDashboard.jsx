import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import ChatPanel from "../components/ChatPanel";
import client from "../api/client";

export default function DoctorDashboard() {
  const [verTodas, setVerTodas] = useState(false);
  const [bandeja, setBandeja] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);
  const [enviando, setEnviando] = useState(false);

  async function cargarBandeja() {
    const { data } = await client.get("/consultas/bandeja/", {
      params: { estado: verTodas ? "todas" : undefined },
    });
    setBandeja(data);
  }

  useEffect(() => {
    cargarBandeja();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verTodas]);

  async function abrirConsulta(id) {
    const { data } = await client.get(`/consultas/${id}/`);
    setSeleccionada(data);
  }

  async function enviarMensaje(contenido) {
    setEnviando(true);
    try {
      await client.post(`/consultas/${seleccionada.id}/mensajes/`, { contenido });
      await abrirConsulta(seleccionada.id);
      await cargarBandeja();
    } finally {
      setEnviando(false);
    }
  }

  async function finalizar() {
    await client.post(`/consultas/${seleccionada.id}/finalizar/`);
    await abrirConsulta(seleccionada.id);
    await cargarBandeja();
  }

  return (
    <DashboardShell
      titulo="Bandeja de mensajes"
      acciones={
        <label className="flex items-center gap-2 text-sm text-ink/60">
          <input type="checkbox" checked={verTodas} onChange={(e) => setVerTodas(e.target.checked)} />
          Ver historial completo
        </label>
      }
    >
      <div className="grid md:grid-cols-3 gap-6">
        <div className="space-y-2">
          {bandeja.length === 0 && <p className="text-sm text-ink/50">No hay consultas por aquí.</p>}
          {bandeja.map((c) => (
            <button
              key={c.id} onClick={() => abrirConsulta(c.id)}
              className={`w-full text-left rounded-xl border px-4 py-3 transition ${
                seleccionada?.id === c.id ? "border-teal bg-white" : "border-ink/10 bg-white/50 hover:bg-white"
              }`}
            >
              <p className="text-sm font-medium">{c.cliente_nombre}</p>
              <p className="text-xs text-ink/50 line-clamp-1 mt-1">{c.motivo}</p>
            </button>
          ))}
        </div>
        <div className="md:col-span-2">
          <ChatPanel
            consulta={seleccionada}
            rolPropio="doctor"
            onEnviarMensaje={enviarMensaje}
            onFinalizar={finalizar}
            enviando={enviando}
          />
        </div>
      </div>
    </DashboardShell>
  );
}
