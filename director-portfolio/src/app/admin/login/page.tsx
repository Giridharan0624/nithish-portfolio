"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Clapperboard,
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
      const msg =
        err instanceof Error ? err.message : "Failed to sign in.";
      if (msg.includes("auth/invalid-credential")) {
        setError("Incorrect email or password. Please try again.");
      } else if (msg.includes("auth/too-many-requests")) {
        setError("Too many failed attempts. Please wait a moment and retry.");
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#09090b] px-6 py-12 text-[#f5f0e8]">
      <div className="hero-vignette pointer-events-none absolute inset-0" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#a19d94] transition hover:text-[#d4a359]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Portfolio
        </Link>

        <div className="rounded-sm border border-[#f5f0e8]/15 bg-[#111114]/95 p-8 md:p-10 shadow-2xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-sm border border-[#d4a359]/50 bg-[#d4a359]/10 text-[#d4a359]">
              <Clapperboard className="h-5 w-5" />
            </div>
            <p className="font-mono-script text-[10px] uppercase tracking-[0.3em] text-[#d4a359]">
              Director&apos;s Studio CMS
            </p>
            <h1 className="font-display mt-2 text-4xl font-light text-[#f5f0e8]">
              Admin Sign In
            </h1>
            <p className="mt-2 text-xs text-[#a19d94]">
              Sign in with your Firebase Auth credentials to update portfolio
              details, films, screenplays, and inquiries.
            </p>
          </div>

          {!configured && (
            <div className="mb-6 rounded-sm border border-[#d4a359]/40 bg-[#d4a359]/10 p-4 text-xs text-[#f5f0e8]/90 space-y-2">
              <div className="flex items-center gap-2 font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#d4a359]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Firebase Setup Needed
              </div>
              <p className="text-[#a19d94] leading-relaxed">
                Copy <code className="text-[#f5f0e8]">.env.example</code> to{" "}
                <code className="text-[#f5f0e8]">.env.local</code>, add your
                Firebase Web App config keys, enable{" "}
                <strong>Email/Password Auth</strong> and{" "}
                <strong>Cloud Firestore</strong>, then restart{" "}
                <code className="text-[#f5f0e8]">npm run dev</code>.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nithishwaran.film@gmail.com"
                autoComplete="email"
                className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359]"
              />
            </div>

            <div>
              <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359]"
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
              className="flex w-full items-center justify-center gap-2.5 rounded-sm bg-[#d4a359] px-6 py-3.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.22em] text-[#09090b] transition hover:bg-[#e3b771] disabled:opacity-45 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {submitting ? "Signing In..." : "Enter Admin Studio"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
