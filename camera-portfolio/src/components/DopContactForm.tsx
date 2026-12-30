"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { submitDopInquiry } from "@/lib/firebase/dop-service";
import { CustomSelect } from "./ThemedUI";

export function DopContactForm({
  fallbackEmail,
  serviceOptions = [],
  preselectedService = "",
}: {
  fallbackEmail: string;
  serviceOptions?: string[];
  preselectedService?: string;
}) {
  const options =
    serviceOptions.length > 0
      ? [...serviceOptions, "Other / Custom Project"]
      : [
          "Cinematography",
          "Video Editing",
          "Color Grading",
          "Brand & Reels",
          "Other / Custom Project",
        ];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [productionHouse, setProductionHouse] = useState("");
  const [shootType, setShootType] = useState(
    preselectedService && options.includes(preselectedService)
      ? preselectedService
      : options[0]
  );

  React.useEffect(() => {
    if (preselectedService && options.includes(preselectedService)) {
      setShootType(preselectedService);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedService]);
  const [shootDates, setShootDates] = useState("");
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
      await submitDopInquiry({
        name: name.trim(),
        email: email.trim(),
        productionHouse: productionHouse.trim(),
        shootType,
        shootDates: shootDates.trim(),
        message: message.trim(),
      });
      setStatus("success");
      setName("");
      setEmail("");
      setProductionHouse("");
      setShootDates("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : "Could not send booking request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-sm border border-[#e8b95c]/40 bg-[#0e1014] p-10 text-center space-y-4">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#e8b95c]" />
        <h3 className="text-2xl font-medium text-[#f0f2f5]">
          Booking Request Logged
        </h3>
        <p className="text-sm text-[#8b929e] max-w-md mx-auto">
          Thank you for checking availability. Your shoot brief has been saved
          and Nithish will reply with rates, camera package options, and dates.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="border border-[#f0f2f5]/20 px-5 py-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#f0f2f5] hover:border-[#e8b95c] hover:text-[#e8b95c] cursor-pointer"
        >
          Send Another Brief
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-[#f0f2f5]/12 bg-[#0e1014] p-6 md:p-8 space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b929e] mb-2">
            Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Producer / Director Name"
            className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c]"
          />
        </div>
        <div>
          <label className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b929e] mb-2">
            Email *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="producer@studio.com"
            className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c]"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b929e] mb-2">
            Production / Banner
          </label>
          <input
            type="text"
            value={productionHouse}
            onChange={(e) => setProductionHouse(e.target.value)}
            placeholder="Indie / Agency"
            className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c]"
          />
        </div>
        <div>
          <label className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b929e] mb-2">
            Service / Project Type
          </label>
          <CustomSelect
            value={shootType}
            onChange={setShootType}
            options={options}
          />
        </div>
        <div>
          <label className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b929e] mb-2">
            Target Dates
          </label>
          <input
            type="text"
            value={shootDates}
            onChange={(e) => setShootDates(e.target.value)}
            placeholder="e.g. Feb 12–15, 2027"
            className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c]"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b929e] mb-2">
          Project Brief &amp; Package Needs *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share location, shoot days, look reference, and whether you need a camera/lighting package..."
          className="w-full rounded-sm border border-[#f0f2f5]/15 bg-[#07080a] px-4 py-3 text-sm text-[#f0f2f5] placeholder-[#555c68] outline-none focus:border-[#e8b95c] resize-y"
        />
      </div>

      {status === "error" && (
        <div className="flex items-start gap-2.5 rounded-sm border border-red-500/30 bg-red-950/30 p-3.5 text-xs text-red-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
          <div>
            <p>{errorMsg}</p>
            {fallbackEmail && (
              <a
                href={`mailto:${fallbackEmail}`}
                className="mt-1 inline-block underline text-[#e8b95c]"
              >
                Email {fallbackEmail} directly →
              </a>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#555c68]">
          Direct to DOP Booking Desk
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-sm bg-[#e8b95c] px-7 py-3 font-mono-tech text-[11px] font-medium uppercase tracking-[0.2em] text-[#07080a] transition hover:bg-[#f2cc7c] disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          {submitting ? "Sending..." : "Check Availability"}
        </button>
      </div>
    </form>
  );
}
