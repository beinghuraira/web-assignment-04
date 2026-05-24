// src/pages/Home.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home fade-up">
      <div className="home-hero">
        <div className="hero-badge">Firebase · React · Auth · RBAC</div>
        <h1 className="hero-title">
          Manage Your Items<br />
          <span className="hero-accent">Securely.</span>
        </h1>
        <p className="hero-sub">
          A role-based CRUD app with Firebase Authentication, Firestore,
          real-time chat, and protected routing.
        </p>
        <div className="hero-actions">
          {user ? (
            <>
              <Link to="/dashboard" className="btn-primary">Go to Dashboard →</Link>
              <Link to="/items" className="btn-ghost">View Items</Link>
            </>
          ) : (
            <>
              <Link to="/register" className="btn-primary">Get Started →</Link>
              <Link to="/login" className="btn-ghost">Sign In</Link>
            </>
          )}
        </div>
      </div>

      <div className="home-features">
        {[
          { icon: "🔐", title: "Authentication", desc: "Email/Password & Google Sign-In with Firebase Auth." },
          { icon: "🛡️", title: "Role-Based Access", desc: "Admin and User roles with fully protected routes." },
          { icon: "📦", title: "CRUD Operations", desc: "Create, read, update, and delete Firestore items." },
          { icon: "💬", title: "Real-Time Chat", desc: "Message other users instantly via Firestore." },
        ].map((f) => (
          <div className="feature-card" key={f.title}>
            <span className="feature-icon">{f.icon}</span>
            <strong>{f.title}</strong>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
