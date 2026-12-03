import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminRequest } from "./adminApi";
import "./blogEditor.css";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await adminRequest("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      navigate("/admin/blogs", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-root min-h-screen bg-slate-100 flex items-center justify-center p-5">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <Link to="/" className="text-sm text-slate-500 hover:text-slate-800">
          ← Back to website
        </Link>
        <div className="mt-8 text-sm font-semibold uppercase tracking-widest text-sky-600">
          Master Intech Solutions
        </div>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Admin sign in</h1>
        <div className="mt-2 text-sm text-slate-500">Manage blog articles and SEO schema.</div>
        {error && (
          <div role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <label className="mt-6 block text-sm font-semibold text-slate-700">Email</label>
        <input
          autoComplete="username"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
        />
        <label className="mt-4 block text-sm font-semibold text-slate-700">Password</label>
        <input
          autoComplete="current-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
        />
        <button
          disabled={busy}
          className="mt-7 w-full rounded-xl bg-[#0d0e0f] px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
