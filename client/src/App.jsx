import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import AuthForm from "./pages/AuthForm";
import StudentDashboard from "./pages/StudentDashboard";
import ProfessorDashboard from "./pages/ProfessorDashboard";
import HODDashboard from "./pages/HODDashboard";
import DeanDashboard from "./pages/DeanDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import VNITClone from "./components/VNITClone";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppContent() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/" element={<VNITClone />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth" element={<AuthForm />} />
        <Route path="/student" element={<ProtectedRoute role="Student"><StudentDashboard/></ProtectedRoute>} />
        <Route path="/professor" element={<ProtectedRoute role="Professor"><ProfessorDashboard/></ProtectedRoute>} />
        <Route path="/hod" element={<ProtectedRoute role="HOD"><HODDashboard/></ProtectedRoute>} />
        <Route path="/dean" element={<ProtectedRoute role="Dean"><DeanDashboard/></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="Admin"><AdminDashboard/></ProtectedRoute>} />
      </Routes>
    </div>
  );
}
