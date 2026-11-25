import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Notice from "../components/Notice.jsx";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", address: "", role: "customer" });
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      nav("/");
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <form className="card narrow" onSubmit={submit}>
      <h1>Create your account</h1>
      <Notice msg={msg} />
      <label>I am a
        <select value={form.role} onChange={set("role")}>
          <option value="customer">Customer (I want tiffin)</option>
          <option value="cook">Home cook (I make tiffin)</option>
        </select>
      </label>
      <label>Name<input required value={form.name} onChange={set("name")} /></label>
      <label>Email<input type="email" required value={form.email} onChange={set("email")} /></label>
      <label>Password (6+ characters)<input type="password" required minLength={6} value={form.password} onChange={set("password")} /></label>
      <label>Phone<input value={form.phone} onChange={set("phone")} /></label>
      <label>Address<textarea rows={2} value={form.address} onChange={set("address")} /></label>
      <button className="btn">Sign up</button>
      <p className="muted">Already registered? <Link to="/login">Log in</Link></p>
    </form>
  );
}
