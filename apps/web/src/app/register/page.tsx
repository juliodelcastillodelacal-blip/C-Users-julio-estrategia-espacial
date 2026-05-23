"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message);
      localStorage.setItem("accessToken", data.accessToken);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-void p-4">
      <motion.form initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit} className="hud-panel w-full max-w-md rounded-lg p-8">
        <h1 className="mb-6 text-center font-hud text-lg uppercase tracking-widest text-hud-cyan">Nuevo imperio</h1>
        <label className="mb-3 block text-xs uppercase text-hud-dim">
          Usuario
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 w-full border border-border bg-void px-3 py-2" required />
        </label>
        <label className="mb-3 block text-xs uppercase text-hud-dim">
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full border border-border bg-void px-3 py-2" required />
        </label>
        <label className="mb-6 block text-xs uppercase text-hud-dim">
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} className="mt-1 w-full border border-border bg-void px-3 py-2" required />
        </label>
        {error && <p className="mb-4 text-sm text-hud-alert">{error}</p>}
        <button type="submit" disabled={loading} className="hud-btn-primary w-full">{loading ? "Creando…" : "Crear cuenta"}</button>
        <p className="mt-4 text-center text-xs"><Link href="/login" className="text-hud-cyan">Ya tengo cuenta</Link></p>
      </motion.form>
    </div>
  );
}
