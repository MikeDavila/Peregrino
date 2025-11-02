import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import {
  getConversations,
  getConversationById,
  doctorReplyText,
  doctorReplyImage,
  markReadForDoctor,
} from "../data/chatStore";

export default function Doctor() {
  const { user, logout } = useAuth();
  const [convs, setConvs] = useState(getConversations());
  const [selectedId, setSelectedId] = useState(convs[0]?.id || null);

  useEffect(() => {
    const id = setInterval(() => setConvs(getConversations()), 1200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!selectedId && convs[0]) setSelectedId(convs[0].id);
  }, [convs, selectedId]);

  const selected = selectedId ? getConversationById(selectedId) : null;

  const onOpenConv = (id) => {
    setSelectedId(id);
    markReadForDoctor(id);
    setConvs(getConversations());
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", minHeight: "calc(100dvh - 64px)" }}>
      {/* Sidebar */}
      <aside style={{ borderRight: "1px solid #e5e7eb", padding: 12 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Chats de pacientes</div>
        <div className="inbox">
          {convs.map(c => {
            const last = c.messages[c.messages.length - 1];
            return (
              <button key={c.id} onClick={() => onOpenConv(c.id)} className={`inbox-item ${c.id === selectedId ? "active" : ""}`}>
                <div className="inbox-title">
                  <span className="avatar">{(c.patient?.nombre || "P")[0]}</span>
                  <div>
                    <div className="name">{c.patient?.nombre || c.id}</div>
                    <div className="line">{last?.type === "triage" ? "📋 Triage enviado" : (last?.text || last?.type)}</div>
                  </div>
                </div>
                {c.unreadForDoctor > 0 && <span className="badge">{c.unreadForDoctor}</span>}
              </button>
            );
          })}
          {convs.length === 0 && <div style={{ fontSize: 14, color: "#64748b" }}>Aún no hay conversaciones.</div>}
        </div>

        <div style={{ marginTop: 16 }}>
          <button onClick={logout} style={{ padding: "8px 12px", borderRadius: 8, background: "#e11d48", color: "#fff", border: 0 }}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Panel */}
      <section style={{ padding: 12, display: "grid", gridTemplateRows: "auto 1fr auto", gap: 8 }}>
        <header>
          {selected ? (
            <>
              <h1 style={{ margin: 0 }}>Paciente: {selected.patient?.nombre}</h1>
              <div style={{ color: "#475569", fontSize: 14 }}>{selected.patient?.email}</div>
            </>
          ) : (<h1>Selecciona una conversación</h1>)}
        </header>

        <div className="msg-list" style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12 }}>
          {selected ? (
            selected.messages.map(m => {
              if (m.type === "image") {
                const isDoc = m.from === "doctor";
                return (
                  <div key={m.id} className={`msg ${isDoc ? "you" : "doc"} image`}>
                    <img src={m.src} alt={m.text || "imagen"} />
                    {m.text && <div className="img-name">{m.text}</div>}
                  </div>
                );
              }
              if (m.type === "triage") {
                const t = m.triage || {};
                return (
                  <div key={m.id} className="triage-card">
                    <div className="triage-title">📋 Triage del paciente</div>
                    <div className="triage-grid">
                      <div><strong>Motivo:</strong> {t.motivo || "-"}</div>
                      <div><strong>Inicio:</strong> {t.inicio || "-"}</div>
                      <div><strong>Duración:</strong> {t.duracion || "-"}</div>
                      <div><strong>Intensidad:</strong> {t.intensidad || "-"}/10</div>
                      <div><strong>Zona:</strong> {t.zona || "-"}</div>
                      <div><strong>Fiebre:</strong> {t.fiebre || "-"}</div>
                      <div><strong>Alergias:</strong> {t.alergias || "-"}</div>
                      <div style={{ gridColumn: "1 / -1" }}><strong>Antecedentes:</strong> {t.antecedentes || "-"}</div>
                      <div style={{ gridColumn: "1 / -1" }}><strong>Medicación:</strong> {t.medicamentos || "-"}</div>
                      <div style={{ gridColumn: "1 / -1" }}><strong>Otros:</strong> {t.otros || "-"}</div>
                    </div>
                  </div>
                );
              }
              const cls = m.from === "doctor" ? "you" : (m.from === "patient" ? "doc" : "meta");
              return <div key={m.id} className={`msg ${cls}`}>{m.text}</div>;
            })
          ) : (
            <div style={{ padding: 16, color: "#64748b" }}>No hay mensajes.</div>
          )}
        </div>

        {selected && <DoctorReplyBar patientId={selected.id} onAfterSend={() => setConvs(getConversations())} />}
      </section>
    </div>
  );
}

function DoctorReplyBar({ patientId, onAfterSend }) {
  const [draft, setDraft] = useState("");
  const fileRef = useRef(null);

  const onSend = (e) => {
    e.preventDefault();
    if (draft.trim()) {
      doctorReplyText(patientId, draft.trim());
      setDraft("");
      onAfterSend?.();
    }
  };

  const onPickImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    doctorReplyImage(patientId, file);
    fileRef.current.value = "";
    onAfterSend?.();
  };

  // Video local del doctor
  const localVideoRef = useRef(null);
  const streamRef = useRef(null);
  const startVideo = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = media;
      if (localVideoRef.current) localVideoRef.current.srcObject = media;
    } catch { alert("No se pudo acceder a la cámara/micrófono."); }
  };
  const stopVideo = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, alignItems: "center" }}>
      <form onSubmit={onSend} className="msg-form" style={{ margin: 0, border: "1px solid #e5e7eb", borderRadius: 12 }}>
        <input className="msg-input" placeholder="Escribe una respuesta…" value={draft} onChange={e => setDraft(e.target.value)} />
        <label className="msg-send" style={{ display: "grid", placeItems: "center", cursor: "pointer" }}>
          📷
          <input ref={fileRef} type="file" accept="image/*" onChange={onPickImage} style={{ display: "none" }} />
        </label>
        <button className="msg-send" type="submit">Enviar</button>
      </form>

      <div className="video-actions" style={{ justifySelf: "end" }}>
        <button className="video-btn primary" onClick={startVideo}>Cámara</button>
        <button className="video-btn" onClick={stopVideo}>Detener</button>
      </div>

      <div className="video-box" style={{ gridColumn: "1 / -1" }}>
        <video ref={localVideoRef} autoPlay playsInline muted />
      </div>
    </div>
  );
}
