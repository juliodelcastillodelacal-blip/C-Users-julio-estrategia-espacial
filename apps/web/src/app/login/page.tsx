"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "Error de acceso");
      localStorage.setItem("accessToken", data.accessToken);
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-void p-4 bg-grid-hud bg-grid-hud">
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="hud-panel w-full max-w-md rounded-lg p-8"
      >
        <h1 className="mb-6 text-center font-hud text-lg uppercase tracking-[0.15em] text-hud-cyan">
          Acceso al imperio
        </h1>

        <label className="mb-4 block text-xs uppercase text-hud-dim">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded border border-border bg-void px-3 py-2 text-hud-green focus:border-hud-cyan focus:outline-none"
            required
          />
        </label>

        <label className="mb-6 block text-xs uppercase text-hud-dim">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded border border-border bg-void px-3 py-2 text-hud-green focus:border-hud-cyan focus:outline-none"
            required
          />
        </label>

        {error && <p className="mb-4 text-sm text-hud-alert">{error}</p>}

        <button type="submit" disabled={loading} className="hud-btn-primary w-full">
          {loading ? "Conectando…" : "Entrar"}
        </button>

        <p className="mt-4 text-center text-xs text-hud-dim">
          <Link href="/" className="text-hud-cyan hover:underline">
            ← Volver
          </Link>
        </p>
      </motion.form>
    </div>
  );
}
