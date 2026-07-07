import { createContext, useContext, useEffect, useState } from "react";
import client, { clearTokens, setTokens } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const rol = localStorage.getItem("peregrino_rol");
    const nombre = localStorage.getItem("peregrino_nombre");
    const id = localStorage.getItem("peregrino_id");
    return rol ? { rol, nombre, id } : null;
  });

  async function login(email, password) {
    const { data } = await client.post("/auth/login/", { email, password });
    setTokens({ access: data.access, refresh: data.refresh });
    localStorage.setItem("peregrino_rol", data.rol);
    localStorage.setItem("peregrino_nombre", data.nombre);
    localStorage.setItem("peregrino_id", data.usuario_id);
    setUsuario({ rol: data.rol, nombre: data.nombre, id: data.usuario_id });
    return data.rol;
  }

  function logout() {
    clearTokens();
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
