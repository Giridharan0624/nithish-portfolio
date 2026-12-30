"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";
import { submitInquiry } from "@/lib/firebase/portfolio-service";

export function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState("Feature / Short Film");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus("idle");
    setErrorMsg("");

    try {
      await submitInquiry({
        name: name.trim(),
        email: email.trim(),
        projectType,
        subject: subject.trim() || "Portfolio Inquiry",
        message: message.trim(),
      });
      setStatus("success");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to send message right now."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-sm border border-[#d4a359]/40 bg-[#121216] p-8 md:p-10 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#d4a359]" />
        <h3 className="font-display text-3xl text-[#f5f0e8]">
          Message Received
        </h3>
        <p className="text-sm text-[#a19d94] max-w-md mx-auto">
          Thank you for reaching out. Your note has been logged directly into
          the studio inbox and Nithish will get back to you shortly.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-2 inline-flex items-center gap-2 border border-[#f5f0e8]/20 px-5 py-2 font-mono-script text-[11px] uppercase tracking-[0.2em] text-[#f5f0e8] transition hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
        >
          Send Another Note
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-[#f5f0e8]/12 bg-[#111114]/90 p-6 md:p-8 space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aarav Krishnan"
            className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359]"
          />
        </div>
        <div>
          <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@studio.com"
            className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359]"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
            Inquiry Type
          </label>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] outline-none transition focus:border-[#d4a359]"
          >
            <option>Feature / Short Film</option>
            <option>Screenplay / Script Request</option>
            <option>Writing Room / Collaboration</option>
            <option>Commercial / Spec Project</option>
            <option>Festival / Press</option>
            <option>General Hello</option>
          </select>
        </div>
        <div>
          <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
            Subject
          </label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Script request / Collaboration"
            className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359]"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94] mb-2">
          Message *
        </label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about the story, timeline, or how you'd like to collaborate..."
          className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-4 py-3 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359] resize-y"
        />
      </div>

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-sm border border-red-500/30 bg-red-950/30 p-3.5 text-xs text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
          <div>
            <p>{errorMsg}</p>
            {fallbackEmail && (
              <a
                href={`mailto:${fallbackEmail}?subject=${encodeURIComponent(subject || "Portfolio Inquiry")}`}
                className="mt-1 inline-block underline text-[#d4a359]"
              >
                Or send directly via email →
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#6e6a62]">
          Stored securely via Firestore
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2.5 rounded-sm bg-[#d4a359] px-7 py-3 font-mono-script text-[11px] font-medium uppercase tracking-[0.22em] text-[#09090b] transition hover:bg-[#e2b672] disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          {submitting ? "Sending..." : "Send Inquiry"}
        </button>
      </div>
    </form>
  );
}
