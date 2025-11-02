// src/components/ChatWidget.jsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../auth/AuthContext";
import {
  ensureConversation,
  getConversationById,
  appendMessage,
  appendTriage,
} from "../data/chatStore";

export default function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("chat"); // chat | form | video
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const listRef = useRef(null);

  // Carga/crea conversación del paciente
  useEffect(() => {
    if (!user) return;
    ensureConversation(user);
    const conv = getConversationById(user.id);
    setMessages(conv?.messages || []);
  }, [user, open]);

  // Autoscroll
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Enviar texto/imagen
  const sendMessage = (text) => {
    if (!user || !text.trim()) return;
    appendMessage({ patientId: user.id, from: "patient", type: "text", text });
    setMessages(getConversationById(user.id).messages);
    setDraft("");
  };
  const sendImage = (file) => {
    if (!user || !file) return;
    appendMessage({
      patientId: user.id,
      from: "patient",
      type: "image",
      src: URL.createObjectURL(file),
      text: file.name,
    });
    setMessages(getConversationById(user.id).messages);
    setImageFile(null);
  };

  // Formulario (triage)
  const [triage, setTriage] = useState({
    motivo: "", inicio: "", duracion: "", intensidad: "5", zona: "",
    fiebre: "no", alergias: "no-sabe", antecedentes: "", medicamentos: "", otros: "",
  });
  const onSubmitTriage = (e) => {
    e.preventDefault();
    if (!user) return;
    appendTriage({ patientId: user.id, triage });
    setMessages(getConversationById(user.id).messages);
    setTab("chat");
    setTriage({
      motivo: "", inicio: "", duracion: "", intensidad: "5", zona: "",
      fiebre: "no", alergias: "no-sabe", antecedentes: "", medicamentos: "", otros: "",
    });
  };

  // --- Video (WebRTC local demo) ---
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null); // placeholder
  const streamRef = useRef(null);

  const startVideo = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = media;
      if (localVideoRef.current) localVideoRef.current.srcObject = media;
      // Para WebRTC real, aquí harías signaling y asignarías el stream remoto a remoteVideoRef.current.srcObject
    } catch (err) {
      alert("No se pudo acceder a la cámara/micrófono.");
      console.error(err);
    }
  };
  const stopVideo = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  // Detener cámara al cerrar burbuja o salir de la pestaña de video
  useEffect(() => { if (!open) stopVideo(); }, [open]);
  useEffect(() => { if (tab !== "video") stopVideo(); }, [tab]);

  // UI
  const ui = (
    <>
      <button className="chat-fab" aria-label="Abrir chat" onClick={() => setOpen(o => !o)}>
        {open ? "✖" : "💬"}
      </button>

      {open && (
        <div className="chat-window" role="dialog" aria-modal>
          <div className="chat-header">
            <strong>Consulta con tu doctor</strong>
            <div style={{ fontSize: 12, color: "#64748b" }}>{user?.nombre || "Paciente"}</div>
          </div>

          <div className="chat-tabs">
            <button className={`chat-tab ${tab === "chat" ? "active" : ""}`} onClick={() => setTab("chat")}>Chat</button>
            <button className={`chat-tab ${tab === "form" ? "active" : ""}`} onClick={() => setTab("form")}>Formulario</button>
            <button className={`chat-tab ${tab === "video" ? "active" : ""}`} onClick={() => setTab("video")}>Video</button>
          </div>

          <div className="chat-body">
            {tab === "chat" && (
              <>
                <div className="msg-list" ref={listRef}>
                  {messages.map(m => {
                    if (m.type === "image") {
                      const isYou = m.from === "patient";
                      return (
                        <div key={m.id} className={`msg ${isYou ? "you" : "doc"} image`}>
                          <img src={m.src} alt={m.text || "imagen"} />
                          {m.text && <div className="img-name">{m.text}</div>}
                        </div>
                      );
                    }
                    if (m.type === "triage") {
                      const t = m.triage || {};
                      return <div key={m.id} className="msg meta">📋 Triage: {t.motivo || "-"} | Intensidad {t.intensidad}/10</div>;
                    }
                    const cls = m.from === "patient" ? "you" : (m.from === "doctor" ? "doc" : "meta");
                    return <div key={m.id} className={`msg ${cls}`}>{m.text}</div>;
                  })}
                </div>

                <form
                  className="msg-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draft.trim()) sendMessage(draft);
                    else if (imageFile) sendImage(imageFile);
                  }}
                >
                  <input
                    className="msg-input"
                    placeholder="Escribe tu mensaje…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <label className="msg-send" style={{ display: "grid", placeItems: "center", cursor: "pointer" }}>
                    📷
                    <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} style={{ display: "none" }} />
                  </label>
                  <button className="msg-send" type="submit">{imageFile ? "Enviar imagen" : "Enviar"}</button>
                </form>
              </>
            )}

            {tab === "form" && (
              <form className="triage" onSubmit={onSubmitTriage}>
                <div>
                  <label>Motivo de la consulta *</label>
                  <input value={triage.motivo} onChange={e => setTriage(t => ({ ...t, motivo: e.target.value }))} required />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div>
                    <label>¿Cuándo inició?</label>
                    <input value={triage.inicio} onChange={e => setTriage(t => ({ ...t, inicio: e.target.value }))} />
                  </div>
                  <div>
                    <label>Duración aprox.</label>
                    <input value={triage.duracion} onChange={e => setTriage(t => ({ ...t, duracion: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div>
                    <label>Intensidad del dolor</label>
                    <select value={triage.intensidad} onChange={e => setTriage(t => ({ ...t, intensidad: e.target.value }))}>
                      {Array.from({ length: 10 }, (_, i) => `${i + 1}`).map(n => <option key={n} value={n}>{n}/10</option>)}
                    </select>
                  </div>
                  <div>
                    <label>Zona/Localización</label>
                    <input value={triage.zona} onChange={e => setTriage(t => ({ ...t, zona: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div>
                    <label>¿Fiebre?</label>
                    <select value={triage.fiebre} onChange={e => setTriage(t => ({ ...t, fiebre: e.target.value }))}>
                      <option value="si">Sí</option><option value="no">No</option>
                    </select>
                  </div>
                  <div>
                    <label>¿Alergias?</label>
                    <select value={triage.alergias} onChange={e => setTriage(t => ({ ...t, alergias: e.target.value }))}>
                      <option value="si">Sí</option><option value="no">No</option><option value="no-sabe">No sabe</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label>Antecedentes</label>
                  <textarea rows={3} value={triage.antecedentes} onChange={e => setTriage(t => ({ ...t, antecedentes: e.target.value }))} />
                </div>
                <div>
                  <label>Medicación actual</label>
                  <textarea rows={2} value={triage.medicamentos} onChange={e => setTriage(t => ({ ...t, medicamentos: e.target.value }))} />
                </div>
                <div>
                  <label>Otros</label>
                  <textarea rows={3} value={triage.otros} onChange={e => setTriage(t => ({ ...t, otros: e.target.value }))} />
                </div>
                <button className="msg-send" type="submit">Enviar formulario</button>
              </form>
            )}

            {tab === "video" && (
              <div className="video-wrap">
                <div className="video-grid">
                  <div className="video-box">
                    {/* Tu cámara/micrófono */}
                    <video ref={localVideoRef} autoPlay playsInline muted />
                  </div>
                  <div className="video-box" style={{ color: "#cbd5e1", fontSize: 12 }}>
                    {/* Placeholder remoto */}
                    <video ref={remoteVideoRef} autoPlay playsInline />
                    {!remoteVideoRef.current?.srcObject && <span>Esperando al doctor…</span>}
                  </div>
                </div>
                <div className="video-actions">
                  <button className="video-btn primary" onClick={startVideo}>Iniciar cámara</button>
                  <button className="video-btn" onClick={stopVideo}>Detener</button>
                </div>
                <div style={{ fontSize: 12, color: "#475569" }}>
                  Consejo: tu navegador solicitará permiso para cámara y micrófono.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );

  // Render en <body> para que sea 100% flotante
  return createPortal(ui, document.body);
}
