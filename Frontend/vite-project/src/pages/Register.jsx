import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api.js";
import AuthShell from "../components/AuthShell.jsx";

export default function Register() {
  const [form, setForm] = useState({ name: "", Age: "", email: "", password: "", height: "", weight: "" });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      await api.post("/register", {
        ...form,
        Age: Number(form.Age),
        height: Number(form.height),
        weight: Number(form.weight),
        role: "user",
      });
      nav("/login", { state: { msg: "Account created. Log in to continue." } });
    } catch (err) {
      setMsg(err.response?.data?.message || "Couldn't create the account. Check the fields and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Create your account" sub="We use your height and weight to put your meals in context.">
      <form onSubmit={submit} className="form">
        <label>Name<input name="name" minLength={3} required value={form.name} onChange={change} /></label>
        <label>Email<input name="email" type="email" required value={form.email} onChange={change} /></label>
        <label>Password<input name="password" type="password" minLength={8} required value={form.password} onChange={change} /></label>
        <div className="row3">
          <label>Age<input name="Age" type="number" min={16} required value={form.Age} onChange={change} /></label>
          <label>Height (cm)<input name="height" type="number" min={1} required value={form.height} onChange={change} /></label>
          <label>Weight (kg)<input name="weight" type="number" min={1} required value={form.weight} onChange={change} /></label>
        </div>
        {msg && <p className="alert">{msg}</p>}
        <button className="btn" disabled={busy}>{busy ? "Creating…" : "Create account"}</button>
      </form>
      <p className="muted switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthShell>
  );
}