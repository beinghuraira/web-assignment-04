// src/pages/EditItem.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import "./Form.css";

export default function EditItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [form, setForm] = useState({ title: "", category: "", description: "", price: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const snap = await getDoc(doc(db, "items", id));
        if (snap.exists()) {
          const d = snap.data();
          // Access control check
          if (!isAdmin && d.createdBy !== user.uid) {
            navigate("/items");
            return;
          }
          setForm({
            title: d.title || "",
            category: d.category || "",
            description: d.description || "",
            price: d.price || "",
          });
        } else {
          setToast({ msg: "Item not found.", type: "error" });
        }
      } catch (err) {
        setToast({ msg: "Error loading: " + err.message, type: "error" });
      }
      setLoading(false);
    };
    fetchItem();
  }, [id, user.uid, isAdmin, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setToast({ msg: "Title is required.", type: "error" });
    setSaving(true);
    try {
      await updateDoc(doc(db, "items", id), {
        ...form,
        price: parseFloat(form.price) || 0,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      setToast({ msg: "Item updated!", type: "success" });
      setTimeout(() => navigate(`/items/${id}`), 1200);
    } catch (err) {
      setToast({ msg: "Error: " + err.message, type: "error" });
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner" style={{ marginTop: 80 }} />;

  return (
    <div className="form-page fade-up">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="form-header">
        <h1>Edit Item</h1>
        <p>Update the details of this Firestore document.</p>
      </div>
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title <span className="req">*</span></label>
          <input name="title" value={form.title} onChange={handleChange} placeholder="Item title" required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Category</label>
            <input name="category" value={form.category} onChange={handleChange} placeholder="e.g. Electronics" />
          </div>
          <div className="form-group">
            <label>Price (PKR)</label>
            <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="0" min="0" />
          </div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe the item..." rows={4} />
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="btn-submit" type="submit" disabled={saving}>
            {saving ? "Saving…" : "Update Item →"}
          </button>
          <button
            type="button"
            className="btn-submit"
            style={{ background: "var(--surface2)", color: "var(--text-muted)" }}
            onClick={() => navigate(`/items/${id}`)}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
