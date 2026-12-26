"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseAuth } from "@/lib/auth";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabaseAuth.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError("Unable to update password. Request a new reset link and try again.");
      return;
    }

    router.push("/explore");
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8">
        <h1 className="text-2xl font-bold mb-6">Choose a new password</h1>
        <label className="block text-sm text-zinc-300 mb-2" htmlFor="new-password">New password</label>
        <input
          id="new-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 outline-none"
        />
        <label className="block text-sm text-zinc-300 mb-2 mt-4" htmlFor="confirm-password">Confirm password</label>
        <input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 outline-none"
        />
        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-xl bg-fuchsia-600 px-4 py-3 font-semibold disabled:opacity-60">
          {loading ? "Updating..." : "Update password"}
        </button>
      </form>
    </main>
  );
}
