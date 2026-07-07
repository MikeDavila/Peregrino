import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell";
import ChatPanel from "../components/ChatPanel";
import client from "../api/client";

const TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "usuarios", label: "Usuarios" },
  { id: "staff", label: "Agregar doctor" },
  { id: "consultas", label: "Consultas" },
  { id: "bitacora", label: "Bitácora" },
];

export default function AdminDashboard() {
  const [tab, setTab] = useState("resumen");

  return (
    <DashboardShell titulo="Panel de administración">
      <div className="flex gap-2 mb-8 flex-wrap">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              tab === t.id ? "bg-teal text-paper" : "bg-white/60 text-ink/70 hover:bg-white"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "resumen" && <Resumen />}
      {tab === "usuarios" && <Usuarios />}
      {tab === "staff" && <CrearStaff />}
      {tab === "consultas" && <ConsultasAdmin />}
      {tab === "bitacora" && <Bitacora />}
    </DashboardShell>
  );
}

function Resumen() {
  const [datos, setDatos] = useState(null);
  useEffect(() => { client.get("/admin/resumen/").then((r) => setDatos(r.data)); }, []);
  if (!datos) return <p className="text-sm text-ink/50">Cargando...</p>;
  const tarjetas = [
    { label: "Consultas realizadas", valor: datos.consultas_realizadas },
    { label: "Consultas pendientes", valor: datos.consultas_pendientes },
    { label: "Usuarios activos", valor: datos.usuarios_activos },
  ];
  return (
    <div className="grid sm:grid-cols-3 gap-6">
      {tarjetas.map((t) => (
        <div key={t.label} className="rounded-2xl border border-ink/10 bg-white/60 p-6">
          <p className="font-mono text-4xl text-teal mb-2">{t.valor}</p>
          <p className="text-sm text-ink/60">{t.label}</p>
        </div>
      ))}
    </div>
  );
}

function Usuarios() {
  const [rol, setRol] = useState("");
  const [usuarios, setUsuarios] = useState([]);

  async function cargar() {
    const { data } = await client.get("/admin/usuarios/", { params: { rol: rol || undefined } });
    setUsuarios(data);
  }
  useEffect(() => { cargar(); }, [rol]); // eslint-disable-line react-hooks/exhaustive-deps

  async function eliminar(id) {
    if (!confirm("¿Dar de baja a este usuario?")) return;
    await client.delete(`/admin/usuarios/${id}/eliminar/`);
    cargar();
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {["", "cliente", "doctor", "administrador"].map((r) => (
          <button key={r} onClick={() => setRol(r)}
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              rol === r ? "bg-ink text-paper" : "bg-white/60 text-ink/60"
            }`}>
            {r || "Todos"}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-ink/10 bg-white/60 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-sage/60 text-left">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Correo</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-t border-ink/10">
                <td className="px-4 py-3">{u.first_name} {u.last_name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.rol}</td>
                <td className="px-4 py-3">{u.activo ? "Activo" : "Dado de baja"}</td>
                <td className="px-4 py-3 text-right">
                  {u.activo && u.rol !== "administrador" && (
                    <button onClick={() => eliminar(u.id)} className="text-xs text-clay underline">
                      Dar de baja
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CrearStaff() {
  const [form, setForm] = useState({ nombre_completo: "", email: "", telefono: "", password: "", rol: "doctor", especializacion: "", horario_atencion: "" });
  const [mensaje, setMensaje] = useState("");

  async function enviar(e) {
    e.preventDefault();
    setMensaje("");
    try {
      await client.post("/admin/usuarios/crear-staff/", form);
      setMensaje("Cuenta creada correctamente.");
      setForm({ nombre_completo: "", email: "", telefono: "", password: "", rol: "doctor", especializacion: "", horario_atencion: "" });
    } catch (err) {
      setMensaje(Object.values(err.response?.data || {}).flat().join(" ") || "No se pudo crear la cuenta.");
    }
  }

  return (
    <form onSubmit={enviar} className="max-w-md rounded-2xl border border-ink/10 bg-white/60 p-6 space-y-4">
      <div className="flex gap-2 mb-2">
        {["doctor", "administrador"].map((r) => (
          <button type="button" key={r} onClick={() => setForm({ ...form, rol: r })}
            className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
              form.rol === r ? "bg-teal text-paper" : "bg-sage text-ink/70"
            }`}>
            {r}
          </button>
        ))}
      </div>
      <input required placeholder="Nombre completo" value={form.nombre_completo}
        onChange={(e) => setForm({ ...form, nombre_completo: e.target.value })}
        className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white" />
      <input required type="email" placeholder="Correo" value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white" />
      <input required placeholder="Teléfono" value={form.telefono}
        onChange={(e) => setForm({ ...form, telefono: e.target.value })}
        className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white" />
      {form.rol === "doctor" && (
        <>
          <input placeholder="Especialización" value={form.especializacion}
            onChange={(e) => setForm({ ...form, especializacion: e.target.value })}
            className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white" />
          <input placeholder="Horario de atención" value={form.horario_atencion}
            onChange={(e) => setForm({ ...form, horario_atencion: e.target.value })}
            className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white" />
        </>
      )}
      <input required type="password" placeholder="Contraseña temporal" value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        className="w-full rounded-lg border border-ink/20 px-3 py-2 bg-white" />
      {mensaje && <p className="text-sm text-teal">{mensaje}</p>}
      <button type="submit" className="w-full py-2.5 rounded-full bg-ochre text-ink font-medium hover:bg-ochre-light transition">
        Crear cuenta
      </button>
    </form>
  );
}

function ConsultasAdmin() {
  const [buscar, setBuscar] = useState("");
  const [soloFinalizadas, setSoloFinalizadas] = useState(true);
  const [consultas, setConsultas] = useState([]);
  const [seleccionada, setSeleccionada] = useState(null);

  async function cargar() {
    const { data } = await client.get("/admin/consultas/", {
      params: { estado: soloFinalizadas ? "finalizada" : undefined, buscar: buscar || undefined },
    });
    setConsultas(data);
  }
  useEffect(() => { cargar(); }, [soloFinalizadas]); // eslint-disable-line react-hooks/exhaustive-deps

  async function abrir(id) {
    const { data } = await client.get(`/consultas/${id}/`);
    setSeleccionada(data);
  }

  async function reactivar() {
    await client.post(`/consultas/${seleccionada.id}/reactivar/`);
    await abrir(seleccionada.id);
    await cargar();
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div>
        <form onSubmit={(e) => { e.preventDefault(); cargar(); }} className="flex gap-2 mb-3">
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)}
            placeholder="Buscar por motivo o correo"
            className="flex-1 rounded-full border border-ink/20 px-3 py-1.5 text-sm bg-white" />
        </form>
        <label className="flex items-center gap-2 text-sm text-ink/60 mb-3">
          <input type="checkbox" checked={soloFinalizadas} onChange={(e) => setSoloFinalizadas(e.target.checked)} />
          Solo finalizadas
        </label>
        <div className="space-y-2">
          {consultas.map((c) => (
            <button key={c.id} onClick={() => abrir(c.id)}
              className={`w-full text-left rounded-xl border px-4 py-3 transition ${
                seleccionada?.id === c.id ? "border-teal bg-white" : "border-ink/10 bg-white/50 hover:bg-white"
              }`}>
              <p className="text-sm font-medium">{c.cliente_nombre}</p>
              <p className="text-xs text-ink/50 line-clamp-1">{c.motivo}</p>
            </button>
          ))}
        </div>
      </div>
      <div className="md:col-span-2">
        <ChatPanel consulta={seleccionada} rolPropio="administrador" onReactivar={reactivar} />
      </div>
    </div>
  );
}

function Bitacora() {
  const [entradas, setEntradas] = useState([]);
  useEffect(() => { client.get("/admin/bitacora/").then((r) => setEntradas(r.data)); }, []);
  return (
    <div className="rounded-2xl border border-ink/10 bg-white/60 overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-sage/60 text-left">
          <tr>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Quién</th>
            <th className="px-4 py-3">Acción</th>
            <th className="px-4 py-3">Entidad</th>
          </tr>
        </thead>
        <tbody>
          {entradas.map((e) => (
            <tr key={e.id} className="border-t border-ink/10">
              <td className="px-4 py-3 font-mono text-xs">{new Date(e.fecha_hora).toLocaleString()}</td>
              <td className="px-4 py-3">{e.actor_nombre}</td>
              <td className="px-4 py-3">{e.tipo_accion}</td>
              <td className="px-4 py-3">{e.entidad_afectada}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
