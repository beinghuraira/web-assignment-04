// src/pages/CreateItem.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";
import "./Form.css";

export default function CreateItem() {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", category: "", description: "", price: "" });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setToast({ msg: "Title is required.", type: "error" });
    setLoading(true);
    try {
      await addDoc(collection(db, "items"), {
        ...form,
        price: parseFloat(form.price) || 0,
        createdBy: user.uid,
        ownerEmail: user.email,
        createdAt: serverTimestamp(),
      });
      setToast({ msg: "Item created successfully!", type: "success" });
      setTimeout(() => navigate("/items"), 1200);
    } catch (err) {
      setToast({ msg: "Error: " + err.message, type: "error" });
      setLoading(false);
    }
  };

  return (
    <div className="form-page fade-up">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="form-header">
        <h1>Create Item</h1>
        <p>Add a new item to your Firestore collection.</p>
      </div>
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title <span className="req">*</span></label>
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. MacBook Pro 14" required />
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
        <button className="btn-submit" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Create Item →"}
        </button>
      </form>
    </div>
  );
}
