import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Hero from "./components/Hero.jsx";
import ValueProposition from "./components/ValueProposition.jsx";
import ServicesGrid from "./components/ServicesGrid.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Doctor from "./pages/Doctor.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        {/* Página pública */}
        <Route
          path="/"
          element={
            <main>
              <Hero />
              <ValueProposition />
              <ServicesGrid />
            </main>
          }
        />

        {/* Login/registro */}
        <Route path="/login" element={<Login />} />

        {/* Paciente */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["paciente"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Doctor (password = Doctor en login) */}
        <Route
          path="/doctor"
          element={
            <ProtectedRoute allowedRoles={["doctor"]}>
              <Doctor />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Footer />
    </>
  );
}
