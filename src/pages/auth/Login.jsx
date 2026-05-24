// src/pages/auth/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Toast from "../../components/Toast";
import "./Auth.css";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [toast, setToast] = useState(null);
  const { signIn, signInGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setToast({ msg: err.message, type: "error" });
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInGoogle();
      navigate("/dashboard");
    } catch (err) {
      setToast({ msg: err.message, type: "error" });
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (!form.email) return setToast({ msg: "Enter your email first.", type: "error" });
    setLoading(true);
    try {
      await resetPassword(form.email);
      setToast({ msg: "Password reset email sent!", type: "success" });
      setResetMode(false);
    } catch (err) {
      setToast({ msg: err.message, type: "error" });
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="auth-card">
        <h1>{resetMode ? "Reset Password" : "Welcome Back"}</h1>
        <p className="subtitle">{resetMode ? "We'll send a reset link to your email." : "Sign in to your account."}</p>

        <form className="auth-form" onSubmit={resetMode ? handleReset : handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
          </div>
          {!resetMode && (
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Your password" required />
            </div>
          )}
          <button className="btn-auth" type="submit" disabled={loading}>
            {loading ? "Please wait…" : resetMode ? "Send Reset Email →" : "Sign In →"}
          </button>
        </form>

        <div style={{ textAlign: "right", marginTop: 10 }}>
          <button className="auth-link-btn" onClick={() => setResetMode(!resetMode)}>
            {resetMode ? "← Back to login" : "Forgot password?"}
          </button>
        </div>

        {!resetMode && (
          <>
            <div className="auth-divider">or</div>
            <button className="btn-google" onClick={handleGoogle} disabled={loading}>
              <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
              Continue with Google
            </button>
          </>
        )}

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
