"use client";

import React, { useEffect } from "react";
import { X, Film, Clock, Globe, Award, Play } from "lucide-react";
import type { WorkItem } from "@/types/portfolio";
import { getVideoEmbedUrl } from "@/lib/media";

interface WorkModalProps {
  work: WorkItem | null;
  onClose: () => void;
}

export function WorkModal({ work, onClose }: WorkModalProps) {
  useEffect(() => {
    if (!work) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [work, onClose]);

  if (!work) return null;

  const embedUrl = getVideoEmbedUrl(work.videoUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-sm border border-[#f5f0e8]/15 bg-[#0f0f13] text-[#f5f0e8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="sticky top-4 float-right mr-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f5f0e8]/20 bg-[#09090b]/80 text-[#f5f0e8] transition hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media header */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#f5f0e8]/10 bg-[#09090b]">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={work.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : work.posterUrl ? (
            <>
              <img
                src={work.posterUrl}
                alt={work.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f13] via-transparent to-black/30" />
              {work.videoUrl && (
                <a
                  href={work.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <span className="inline-flex items-center gap-2.5 rounded-full border border-[#d4a359]/60 bg-black/65 px-6 py-3 text-xs font-mono-script uppercase tracking-[0.2em] text-[#f5f0e8] backdrop-blur-sm transition group-hover:bg-[#d4a359] group-hover:text-[#09090b]">
                    <Play className="h-3.5 w-3.5 fill-current" /> Watch Film
                  </span>
                </a>
              )}
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#191714] via-[#101014] to-[#09090b] p-8 text-center">
              <div className="mb-3 h-px w-16 bg-[#d4a359]/50" />
              <p className="font-mono-script text-[11px] uppercase tracking-[0.35em] text-[#d4a359]">
                {work.aspectRatio || "2.39:1"} · {work.category}
              </p>
              <h3 className="font-display mt-3 text-4xl md:text-6xl font-light italic tracking-wide text-[#f5f0e8]">
                {work.title}
              </h3>
              <p className="mt-4 max-w-md text-xs font-mono-script uppercase tracking-[0.2em] text-[#a19d94]">
                {work.videoUrl
                  ? "External Screening Link Attached"
                  : "Still & Trailer Pending — Upload in Admin"}
              </p>
              {work.videoUrl && (
                <a
                  href={work.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#d4a359] px-5 py-2.5 text-xs font-mono-script uppercase tracking-[0.2em] text-[#d4a359] transition hover:bg-[#d4a359] hover:text-[#09090b]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Open Screening
                </a>
              )}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="p-6 md:p-10 space-y-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#f5f0e8]/10 pb-6">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#d4a359]">
                <span>{work.category}</span>
                <span className="text-[#6e6a62]">/</span>
                <span>{work.year}</span>
                <span className="text-[#6e6a62]">/</span>
                <span>{work.status}</span>
              </div>
              <h2 className="font-display mt-2 text-4xl md:text-5xl font-light tracking-tight text-[#f5f0e8]">
                {work.title}
              </h2>
              <p className="mt-2 text-sm text-[#a19d94]">
                Role: <span className="text-[#f5f0e8]">{work.role}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3 font-mono-script text-[11px] uppercase tracking-[0.14em] text-[#a19d94]">
              {work.runtime && (
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#f5f0e8]/12 px-3 py-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#d4a359]" /> {work.runtime}
                </span>
              )}
              {work.aspectRatio && (
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#f5f0e8]/12 px-3 py-1.5">
                  <Film className="h-3.5 w-3.5 text-[#d4a359]" /> {work.aspectRatio}
                </span>
              )}
              {work.language && (
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#f5f0e8]/12 px-3 py-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#d4a359]" /> {work.language}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h4 className="font-mono-script text-[11px] uppercase tracking-[0.25em] text-[#d4a359] mb-2">
                  Logline
                </h4>
                <p className="font-display text-2xl italic leading-snug text-[#f5f0e8]/95">
                  “{work.logline}”
                </p>
              </div>

              {work.synopsis && (
                <div>
                  <h4 className="font-mono-script text-[11px] uppercase tracking-[0.25em] text-[#a19d94] mb-2">
                    Synopsis
                  </h4>
                  <p className="text-sm leading-relaxed text-[#f5f0e8]/80 whitespace-pre-line">
                    {work.synopsis}
                  </p>
                </div>
              )}

              {work.directorNote && (
                <div className="border-l-2 border-[#d4a359]/60 pl-5 py-1">
                  <h4 className="font-mono-script text-[11px] uppercase tracking-[0.25em] text-[#d4a359] mb-2">
                    Director&apos;s Note
                  </h4>
                  <p className="text-sm leading-relaxed text-[#a19d94] italic">
                    {work.directorNote}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {work.format && (
                <div>
                  <h4 className="font-mono-script text-[11px] uppercase tracking-[0.25em] text-[#a19d94] mb-1.5">
                    Technical Format
                  </h4>
                  <p className="text-sm text-[#f5f0e8]/90">{work.format}</p>
                </div>
              )}

              {work.laurels && work.laurels.length > 0 && (
                <div>
                  <h4 className="font-mono-script text-[11px] uppercase tracking-[0.25em] text-[#a19d94] mb-2.5">
                    Selections &amp; Laurels
                  </h4>
                  <ul className="space-y-2">
                    {work.laurels.map((laurel, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[#f5f0e8]/85"
                      >
                        <Award className="h-3.5 w-3.5 shrink-0 text-[#d4a359] mt-0.5" />
                        <span>{laurel}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {work.credits && work.credits.length > 0 && (
                <div>
                  <h4 className="font-mono-script text-[11px] uppercase tracking-[0.25em] text-[#a19d94] mb-2.5">
                    Key Credits
                  </h4>
                  <div className="divide-y divide-[#f5f0e8]/10 border-t border-b border-[#f5f0e8]/10">
                    {work.credits.map((credit, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4 py-2 text-xs"
                      >
                        <span className="text-[#a19d94]">{credit.role}</span>
                        <span className="text-[#f5f0e8] text-right">
                          {credit.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
