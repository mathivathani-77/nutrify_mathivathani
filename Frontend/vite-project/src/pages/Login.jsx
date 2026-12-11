import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api.js";
import { useAuth } from "../auth.jsx";
import AuthShell from "../components/AuthShell.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const info = useLocation().state?.msg;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const { data } = await api.post("/login", form);
      if (data.Token) {
        login(data.Token);
        nav("/foods");
      } else setMsg(data.message); // "User not found" / "Incorrect Password"
    } catch (err) {
      setMsg(err.response?.status === 429 ? "Too many attempts. Try again in 5 minutes." : "Can't reach the server. Is the backend running?");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Welcome back" sub="Log in to see today's meals.">
      {info && <p className="note">{info}</p>}
      <form onSubmit={submit} className="form">
        <label>Email<input name="email" type="email" required value={form.email} onChange={change} /></label>
        <label>Password<input name="password" type="password" required value={form.password} onChange={change} /></label>
        {msg && <p className="alert">{msg}</p>}
        <button className="btn" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
      <p className="muted switch">New here? <Link to="/register">Create an account</Link></p>
    </AuthShell>
  );
}