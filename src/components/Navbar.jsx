// src/components/Navbar.jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {
  const { user, profile, isAdmin, logOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logOut();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <span className="brand-icon">⬡</span> ItemVault
      </NavLink>

      <div className="navbar-links">
        <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
          Home
        </NavLink>

        {user && (
          <>
            <NavLink to="/items" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              All Items
            </NavLink>
            <NavLink to="/create" className={({ isActive }) => isActive ? "nav-link active btn-create" : "nav-link btn-create"}>
              + Create
            </NavLink>
            <NavLink to="/chat" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              💬 Chat
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                🛡 Admin
              </NavLink>
            )}
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              Dashboard
            </NavLink>
          </>
        )}

        {user ? (
          <button className="nav-link btn-logout" onClick={handleLogout}>
            Sign Out
          </button>
        ) : (
          <>
            <NavLink to="/login"    className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>Login</NavLink>
            <NavLink to="/register" className={({ isActive }) => isActive ? "nav-link active btn-create" : "nav-link btn-create"}>Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
