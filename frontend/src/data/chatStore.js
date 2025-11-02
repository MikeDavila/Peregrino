// src/data/chatStore.js
const KEY = "demo_chats_v1";

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  // Semilla (si no hay nada)
  const seed = { conversations: [] };
  localStorage.setItem(KEY, JSON.stringify(seed));
  return seed;
}

function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export function getConversations() {
  const db = load();
  // ordenar por updatedAt desc
  db.conversations.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return db.conversations;
}

export function getConversationById(id) {
  const db = load();
  return db.conversations.find(c => c.id === id) || null;
}

export function ensureConversation(patient) {
  const db = load();
  let conv = db.conversations.find(c => c.id === patient.id);
  if (!conv) {
    conv = {
      id: patient.id,
      patient: { id: patient.id, nombre: patient.nombre, email: patient.email },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      unreadForDoctor: 0,
      unreadForPatient: 0,
      messages: [
        { id: crypto.randomUUID(), from: "system", type: "meta", text: "Conversación creada", ts: Date.now() },
      ],
    };
    db.conversations.push(conv);
    save(db);
  }
  return conv;
}

function updateConversation(conv) {
  const db = load();
  const idx = db.conversations.findIndex(c => c.id === conv.id);
  if (idx >= 0) {
    db.conversations[idx] = conv;
    save(db);
  }
}

export function appendMessage({ patientId, from, type = "text", text = "", src = null }) {
  const db = load();
  const conv = db.conversations.find(c => c.id === patientId);
  if (!conv) return;
  conv.messages.push({ id: crypto.randomUUID(), from, type, text, src, ts: Date.now() });
  conv.updatedAt = Date.now();
  if (from === "patient") conv.unreadForDoctor += 1;
  if (from === "doctor") conv.unreadForPatient += 1;
  updateConversation(conv);
}

export function appendTriage({ patientId, triage }) {
  const db = load();
  const conv = db.conversations.find(c => c.id === patientId);
  if (!conv) return;
  conv.messages.push({
    id: crypto.randomUUID(),
    from: "patient",
    type: "triage",
    triage,
    ts: Date.now(),
  });
  conv.updatedAt = Date.now();
  conv.unreadForDoctor += 1;
  updateConversation(conv);
}

export function markReadForDoctor(patientId) {
  const db = load();
  const conv = db.conversations.find(c => c.id === patientId);
  if (!conv) return;
  conv.unreadForDoctor = 0;
  updateConversation(conv);
}

export function doctorReplyText(patientId, text) {
  appendMessage({ patientId, from: "doctor", type: "text", text });
}

export function doctorReplyImage(patientId, file) {
  const src = URL.createObjectURL(file);
  appendMessage({ patientId, from: "doctor", type: "image", src, text: file.name || "imagen" });
}
