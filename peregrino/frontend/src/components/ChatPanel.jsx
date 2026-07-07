import { useState } from "react";

const ETIQUETAS_ESTADO = {
  pendiente_pago: { texto: "Pendiente de pago", color: "bg-ink/10 text-ink/60" },
  pendiente: { texto: "Pendiente", color: "bg-ochre/20 text-ochre-dark" },
  respondida: { texto: "Respondida", color: "bg-teal/10 text-teal" },
  finalizada: { texto: "Finalizada", color: "bg-clay/10 text-clay" },
};

export default function ChatPanel({ consulta, rolPropio, onEnviarMensaje, onFinalizar, onReactivar, enviando }) {
  const [texto, setTexto] = useState("");

  if (!consulta) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white/50 p-10 text-center text-ink/50">
        Selecciona una consulta para ver el chat.
      </div>
    );
  }

  const bloqueada = consulta.esta_bloqueada_para_cliente && rolPropio === "cliente";
  const estado = ETIQUETAS_ESTADO[consulta.estado] || {};

  function enviar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    onEnviarMensaje(texto.trim());
    setTexto("");
  }

  return (
    <div className="rounded-2xl border border-ink/10 bg-white/60 flex flex-col h-[32rem]">
      <div className="px-6 py-4 border-b border-ink/10 flex items-center justify-between">
        <div>
          <p className="font-display text-lg">Consulta #{consulta.id}</p>
          <p className="text-sm text-ink/60 line-clamp-1 max-w-md">{consulta.motivo}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-mono px-2 py-1 rounded-full ${estado.color}`}>{estado.texto}</span>
          {rolPropio === "doctor" && consulta.estado !== "finalizada" && (
            <button onClick={onFinalizar}
              className="text-xs px-3 py-1.5 rounded-full border border-clay text-clay hover:bg-clay/10 transition">
              Finalizar consulta
            </button>
          )}
          {rolPropio === "administrador" && consulta.estado === "finalizada" && (
            <button onClick={onReactivar}
              className="text-xs px-3 py-1.5 rounded-full border border-teal text-teal hover:bg-teal/10 transition">
              Reactivar consulta
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {consulta.mensajes?.length ? (
          consulta.mensajes.map((m) => (
            <div key={m.id} className={`max-w-[75%] ${m.autor_rol === rolPropio ? "ml-auto text-right" : ""}`}>
              <div
                className={`inline-block rounded-2xl px-4 py-2 text-sm ${
                  m.autor_rol === rolPropio ? "bg-teal text-paper" : "bg-sage text-ink"
                }`}
              >
                {m.contenido}
              </div>
              <p className="text-[11px] text-ink/40 mt-1">{m.autor_nombre}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-ink/40 text-center mt-10">Todavía no hay mensajes.</p>
        )}
      </div>

      <div className="px-6 py-4 border-t border-ink/10">
        {bloqueada ? (
          <p className="text-sm text-clay text-center">
            Esta consulta fue finalizada. Inicia y paga una nueva consulta para continuar.
          </p>
        ) : consulta.estado === "pendiente_pago" ? (
          <p className="text-sm text-ink/50 text-center">Esperando confirmación de pago.</p>
        ) : (
          <form onSubmit={enviar} className="flex gap-3">
            <input
              value={texto} onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1 rounded-full border border-ink/20 px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-teal"
            />
            <button type="submit" disabled={enviando}
              className="px-5 py-2 rounded-full bg-teal text-paper text-sm font-medium hover:bg-teal-light transition disabled:opacity-60">
              Enviar
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
