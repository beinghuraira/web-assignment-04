// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

// Pages
import Home         from "./pages/Home";
import Login        from "./pages/auth/Login";
import Register     from "./pages/auth/Register";
import UserDashboard from "./pages/user/UserDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AllItems     from "./pages/AllItems";
import CreateItem   from "./pages/CreateItem";
import ViewItem     from "./pages/ViewItem";
import EditItem     from "./pages/EditItem";
import Chat         from "./pages/chat/Chat";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main style={{ minHeight: "calc(100vh - 70px)", padding: "0 0 60px" }}>
          <Routes>
            {/* Public */}
            <Route path="/"         element={<Home />} />
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected — any authenticated user */}
            <Route path="/dashboard" element={
              <ProtectedRoute><UserDashboard /></ProtectedRoute>
            } />
            <Route path="/items" element={
              <ProtectedRoute><AllItems /></ProtectedRoute>
            } />
            <Route path="/items/:id" element={
              <ProtectedRoute><ViewItem /></ProtectedRoute>
            } />
            <Route path="/create" element={
              <ProtectedRoute><CreateItem /></ProtectedRoute>
            } />
            <Route path="/edit/:id" element={
              <ProtectedRoute><EditItem /></ProtectedRoute>
            } />
            <Route path="/chat" element={
              <ProtectedRoute><Chat /></ProtectedRoute>
            } />

            {/* Protected — Admin only */}
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
            } />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
