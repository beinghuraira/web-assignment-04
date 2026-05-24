// src/pages/user/UserDashboard.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import "./Dashboard.css";

export default function UserDashboard() {
  const { user, profile, deleteAccount, logOut } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      try {
        const q = query(collection(db, "items"), where("createdBy", "==", user.uid));
        const snap = await getDocs(q);
        setMyItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetch();
  }, [user.uid]);

  const handleDeleteAccount = async () => {
    if (!window.confirm("Permanently delete your account? This cannot be undone.")) return;
    try {
      await deleteAccount();
      navigate("/");
    } catch (err) {
      setToast({ msg: "Error: " + err.message, type: "error" });
    }
  };

  return (
    <div className="dashboard fade-up">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="dashboard-header">
        <div>
          <h1>My Dashboard</h1>
          <p className="subtitle">Welcome back, {profile?.displayName || user.email} 👋</p>
        </div>
        <span className="role-badge user">User</span>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">📦</span>
          <div>
            <div className="stat-num">{loading ? "…" : myItems.length}</div>
            <div className="stat-label">My Items</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">💰</span>
          <div>
            <div className="stat-num">
              {loading ? "…" : "PKR " + myItems.reduce((s, i) => s + (Number(i.price) || 0), 0).toLocaleString()}
            </div>
            <div className="stat-label">Total Value</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🏷️</span>
          <div>
            <div className="stat-num">
              {loading ? "…" : new Set(myItems.map((i) => i.category).filter(Boolean)).size}
            </div>
            <div className="stat-label">Categories</div>
          </div>
        </div>
      </div>

      {/* Profile Info */}
      <div className="info-card">
        <h3>Account Info</h3>
        <div className="info-row"><span>Email</span><strong>{user.email}</strong></div>
        <div className="info-row"><span>Name</span><strong>{profile?.displayName || "—"}</strong></div>
        <div className="info-row"><span>Role</span><strong>{profile?.role}</strong></div>
        <div className="info-row"><span>UID</span><code>{user.uid}</code></div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/create" className="qa-btn primary">+ New Item</Link>
        <Link to="/items"  className="qa-btn">View All Items</Link>
        <Link to="/chat"   className="qa-btn">💬 Chat</Link>
      </div>

      {/* My Items preview */}
      {!loading && myItems.length > 0 && (
        <div className="info-card" style={{ marginTop: 24 }}>
          <h3>My Recent Items</h3>
          {myItems.slice(0, 5).map((item) => (
            <div className="info-row" key={item.id}>
              <Link to={`/items/${item.id}`}>{item.title}</Link>
              <span>{item.category || "—"}</span>
            </div>
          ))}
          {myItems.length > 5 && (
            <Link to="/items" style={{ color: "var(--accent)", fontSize: "0.9rem" }}>
              View all {myItems.length} items →
            </Link>
          )}
        </div>
      )}

      {/* Danger Zone */}
      <div className="danger-zone-card">
        <h3>Danger Zone</h3>
        <p>Permanently remove your account and all associated data.</p>
        <button className="btn-danger" onClick={handleDeleteAccount}>Delete Account</button>
      </div>
    </div>
  );
}
