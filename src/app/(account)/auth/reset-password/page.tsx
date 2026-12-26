"use client";

import { useState } from "react";
import Link from "next/link";
import { supabaseAuth } from "@/lib/auth";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setLoading(true);
    const { error: resetError } = await supabaseAuth.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
    });
    setLoading(false);

    if (resetError) {
      setError("Unable to send a reset email. Please try again.");
      return;
    }

    setMessage("If an account exists for this email, a password reset link has been sent.");
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8">
        <h1 className="text-2xl font-bold mb-2">Reset password</h1>
        <p className="text-zinc-400 text-sm mb-6">We will email you a verified reset link.</p>
        <label className="block text-sm text-zinc-300 mb-2" htmlFor="reset-email">Email</label>
        <input
          id="reset-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 outline-none"
        />
        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        {message && <p className="mt-4 text-sm text-emerald-400">{message}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-xl bg-fuchsia-600 px-4 py-3 font-semibold disabled:opacity-60">
          {loading ? "Sending..." : "Send reset link"}
        </button>
        <Link href="/auth" className="block mt-5 text-center text-sm text-zinc-400 hover:text-white">Back to login</Link>
      </form>
    </main>
  );
}
