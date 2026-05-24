// src/pages/AllItems.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, deleteDoc, doc, orderBy, query, where } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import "./AllItems.css";

export default function AllItems() {
  const { user, isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      let q;
      if (isAdmin) {
        // Admin sees all items
        q = query(collection(db, "items"), orderBy("createdAt", "desc"));
      } else {
        // Normal users see only their own items
        q = query(
          collection(db, "items"),
          where("createdBy", "==", user.uid),
          orderBy("createdAt", "desc")
        );
      }
      const snap = await getDocs(q);
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      // Fallback without ordering
      const snap = await getDocs(collection(db, "items"));
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setItems(isAdmin ? all : all.filter((i) => i.createdBy === user.uid));
    }
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, [isAdmin, user.uid]);

  const handleDelete = async (item) => {
    if (!isAdmin && item.createdBy !== user.uid) {
      return setToast({ msg: "You can only delete your own items.", type: "error" });
    }
    if (!window.confirm("Delete this item?")) return;
    setDeleting(item.id);
    try {
      await deleteDoc(doc(db, "items", item.id));
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setToast({ msg: "Item deleted.", type: "success" });
    } catch (err) {
      setToast({ msg: "Error deleting: " + err.message, type: "error" });
    }
    setDeleting(null);
  };

  const canEdit = (item) => isAdmin || item.createdBy === user.uid;

  return (
    <div className="all-items fade-up">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="all-items-header">
        <div>
          <h1>{isAdmin ? "All Items" : "My Items"}</h1>
          <p>{items.length} item{items.length !== 1 ? "s" : ""}{isAdmin ? " total" : " in your collection"}</p>
        </div>
        <Link to="/create" className="btn-add">+ Add New</Link>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No items yet</h3>
          <p>Create your first item to get started.</p>
          <Link to="/create" className="btn-primary-sm">Create Item →</Link>
        </div>
      ) : (
        <div className="items-grid">
          {items.map((item, i) => (
            <div className="item-card fade-up" key={item.id} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="item-card-top">
                {item.category && <span className="item-category">{item.category}</span>}
                {item.price > 0 && <span className="item-price">PKR {Number(item.price).toLocaleString()}</span>}
              </div>
              <h3 className="item-title">{item.title}</h3>
              {item.description && (
                <p className="item-desc">{item.description.slice(0, 100)}{item.description.length > 100 ? "…" : ""}</p>
              )}
              {isAdmin && item.ownerEmail && (
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 8 }}>
                  👤 {item.ownerEmail}
                </p>
              )}
              <div className="item-actions">
                <Link to={`/items/${item.id}`} className="action-view">View</Link>
                {canEdit(item) && (
                  <>
                    <Link to={`/edit/${item.id}`} className="action-edit">Edit</Link>
                    <button
                      className="action-delete"
                      onClick={() => handleDelete(item)}
                      disabled={deleting === item.id}
                    >
                      {deleting === item.id ? "…" : "Delete"}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
