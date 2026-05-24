// src/pages/ViewItem.jsx
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import "./ViewItem.css";

export default function ViewItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const snap = await getDoc(doc(db, "items", id));
        if (snap.exists()) {
          setItem({ id: snap.id, ...snap.data() });
        } else {
          setToast({ msg: "Item not found.", type: "error" });
        }
      } catch (err) {
        setToast({ msg: "Error: " + err.message, type: "error" });
      }
      setLoading(false);
    };
    fetchItem();
  }, [id]);

  const canModify = item && (isAdmin || item.createdBy === user?.uid);

  const handleDelete = async () => {
    if (!canModify) return setToast({ msg: "Not authorized.", type: "error" });
    if (!window.confirm("Delete this item permanently?")) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "items", id));
      setToast({ msg: "Deleted.", type: "success" });
      setTimeout(() => navigate("/items"), 1000);
    } catch (err) {
      setToast({ msg: "Error: " + err.message, type: "error" });
      setDeleting(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;

  if (!item) return (
    <div className="view-page">
      <div className="not-found">
        <h2>Item not found</h2>
        <Link to="/items">← Back to All Items</Link>
      </div>
    </div>
  );

  return (
    <div className="view-page fade-up">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="view-breadcrumb">
        <Link to="/items">All Items</Link> <span>/</span> <span>{item.title}</span>
      </div>

      <div className="view-card">
        <div className="view-card-header">
          {item.category && <span className="item-category">{item.category}</span>}
          {item.price > 0 && <span className="view-price">PKR {Number(item.price).toLocaleString()}</span>}
        </div>

        <h1 className="view-title">{item.title}</h1>

        {item.description && (
          <div className="view-section">
            <label>Description</label>
            <p>{item.description}</p>
          </div>
        )}

        <div className="view-meta">
          <div className="meta-item">
            <label>Document ID</label>
            <code>{item.id}</code>
          </div>
          {item.ownerEmail && (
            <div className="meta-item">
              <label>Owner</label>
              <span>{item.ownerEmail}</span>
            </div>
          )}
          {item.createdAt && (
            <div className="meta-item">
              <label>Created</label>
              <span>{item.createdAt.toDate?.().toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" }) ?? "—"}</span>
            </div>
          )}
        </div>

        {canModify && (
          <div className="view-actions">
            <Link to={`/edit/${item.id}`} className="btn-edit">Edit Item</Link>
            <button className="btn-delete" onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete Item"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
