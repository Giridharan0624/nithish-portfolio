"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Aperture,
  ArrowLeft,
  KeyRound,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, isAuthorizedAdmin, loading, configured, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user && isAuthorizedAdmin) {
      router.replace("/admin");
    }
  }, [loading, user, isAuthorizedAdmin, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace("/admin");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to sign in.";
      if (msg.includes("auth/invalid-credential")) {
        setError("Incorrect email or password.");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#07080a] px-6 py-12 text-[#f0f2f5]">
      <div className="monitor-glow pointer-events-none absolute inset-0" />
      <div className="viewfinder-grid pointer-events-none absolute inset-0" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8b929e] hover:text-[#e8b95c]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to DOP Portfolio
        </Link>

        <div className="rounded-sm border border-[#f0f2f5]/15 bg-[#0e1014]/95 p-8 md:p-10 shadow-2xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-[#e8b95c]/50 bg-[#e8b95c]/10 text-[#e8b95c]">
              <Aperture className="h-5 w-5" />
            </div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.28em] text-[#e8b95c]">
              Camera Dept CMS
            </p>
            <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#f0f2f5]">
              DOP Admin Login
            </h1>
            <p className="mt-2 text-xs text-[#8b929e]">
              Manage showreel, frames, camera package, and booking inquiries.
            </p>
          </div>

          {!configured && (
            <div className="mb-6 rounded-sm border border-[#e8b95c]/40 bg-[#e8b95c]/10 p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#e8b95c]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Firebase Setup Needed
              </div>
              <p className="text-[#8b929e] leading-relaxed">
                Copy <code className="text-[#f0f2f5]">.env.example</code> to{" "}
                <code className="text-[#f0f2f5]">.env.local</code> with your
                Firebase Web App config. Collections are prefixed with{" "}
                <code className="text-[#e8b95c]">dop_</code> so you can share
                the same Firebase project safely.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8b929e] mb-2">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nithishwaran.dop@gmail.com"
                className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c]"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#8b929e] mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c]"
              />
            </div>

            {error && (
              <div className="rounded-sm border border-red-500/35 bg-red-950/35 px-4 py-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !configured}
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#e8b95c] px-6 py-3.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#07080a] hover:bg-[#f2cc7c] disabled:opacity-45 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {submitting ? "Signing In..." : "Enter DOP Studio"}
            </button>

            {!configured && (
              <Link
                href="/admin"
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#e8b95c]/50 px-6 py-3 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#e8b95c] transition hover:bg-[#e8b95c]/10"
              >
                Preview Admin UI (No Login) →
              </Link>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
