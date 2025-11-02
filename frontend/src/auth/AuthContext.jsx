import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

// ID estable basado en el email (en vez de randomUUID)
const idFromEmail = (email = "demo@correo.com") =>
  "u:" + String(email).trim().toLowerCase();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const raw = localStorage.getItem("demo_user");
    if (raw) setUser(JSON.parse(raw));
    setLoading(false);
  }, []);

  // pass === "Doctor" => doctor; si no, paciente
  const login = (email, password, nombreOpt) => {
    const role = password === "Doctor" ? "doctor" : "paciente";
    const id = idFromEmail(email || "demo@correo.com");
    const mockUser = {
      id,
      nombre: nombreOpt || (role === "doctor" ? "Dr./Dra." : "Paciente Demo"),
      email: email || "demo@correo.com",
      role,
      seguro: role === "paciente" ? "Privado" : undefined,
      tipoSangre: role === "paciente" ? "O+" : undefined,
    };
    setUser(mockUser);
    localStorage.setItem("demo_user", JSON.stringify(mockUser));
    return mockUser;
  };

  const register = ({ nombre, email, password }) => {
    return login(email, password, nombre);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("demo_user");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
