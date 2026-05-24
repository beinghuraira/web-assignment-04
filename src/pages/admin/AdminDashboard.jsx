// src/pages/admin/AdminDashboard.jsx
import { useEffect, useState } from "react";
import { collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import "../user/Dashboard.css";

export default function AdminDashboard() {
  const { user, profile } = useAuth();
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      const [usersSnap, itemsSnap] = await Promise.all([
        getDocs(collection(db, "users")),
        getDocs(collection(db, "items")),
      ]);
      setUsers(usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setItems(itemsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    fetchAll();
  }, []);

  const handleRoleChange = async (uid, newRole) => {
    try {
      await updateDoc(doc(db, "users", uid), { role: newRole });
      setUsers((prev) => prev.map((u) => (u.uid === uid ? { ...u, role: newRole } : u)));
      setToast({ msg: "Role updated!", type: "success" });
    } catch (err) {
      setToast({ msg: err.message, type: "error" });
    }
  };

  const adminCount  = users.filter((u) => u.role === "admin").length;
  const userCount   = users.filter((u) => u.role === "user").length;
  const totalValue  = items.reduce((s, i) => s + (Number(i.price) || 0), 0);
  const categories  = new Set(items.map((i) => i.category).filter(Boolean)).size;

  return (
    <div className="dashboard fade-up">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="subtitle">Full system overview — {profile?.displayName || user.email}</p>
        </div>
        <span className="role-badge admin">Admin</span>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">👥</span>
          <div>
            <div className="stat-num">{loading ? "…" : users.length}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🛡️</span>
          <div>
            <div className="stat-num">{loading ? "…" : adminCount}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📦</span>
          <div>
            <div className="stat-num">{loading ? "…" : items.length}</div>
            <div className="stat-label">Total Items</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">💰</span>
          <div>
            <div className="stat-num">{loading ? "…" : "PKR " + totalValue.toLocaleString()}</div>
            <div className="stat-label">Total Value</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🏷️</span>
          <div>
            <div className="stat-num">{loading ? "…" : categories}</div>
            <div className="stat-label">Categories</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">👤</span>
          <div>
            <div className="stat-num">{loading ? "…" : userCount}</div>
            <div className="stat-label">Regular Users</div>
          </div>
        </div>
      </div>

      {/* User Management */}
      <div className="info-card">
        <h3>User Management</h3>
        {loading ? (
          <div className="spinner" />
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name / Email</th>
                  <th>UID</th>
                  <th>Role</th>
                  <th>Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.uid}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{u.displayName || "—"}</div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{u.email}</div>
                    </td>
                    <td><code style={{ fontSize: "0.75rem" }}>{u.uid?.slice(0, 10)}…</code></td>
                    <td>
                      <span className={`role-badge ${u.role}`} style={{ fontSize: "0.75rem" }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <select
                        className="role-select"
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.uid, e.target.value)}
                        disabled={u.uid === user.uid}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* All Items summary */}
      <div className="info-card">
        <h3>Recent Items (all users)</h3>
        {loading ? (
          <div className="spinner" />
        ) : items.slice(0, 8).map((item) => (
          <div className="info-row" key={item.id}>
            <span>{item.title}</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              {item.category || "—"} · PKR {Number(item.price || 0).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
