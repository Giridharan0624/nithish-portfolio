"use client";

import React, { useEffect } from "react";
import { Aperture, Camera, Clock, Palette, Play, X } from "lucide-react";
import type { DopWork } from "@/types/dop";
import { getVideoEmbedUrl, isDirectVideoUrl } from "@/lib/media";

export function DopWorkModal({
  work,
  onClose,
}: {
  work: DopWork | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!work) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [work, onClose]);

  if (!work) return null;

  const embedUrl = getVideoEmbedUrl(work.videoUrl);
  const directVideo = isDirectVideoUrl(work.videoUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-8 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-sm border border-[#f0f2f5]/15 bg-[#0c0e12] text-[#f0f2f5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="sticky top-4 float-right mr-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#f0f2f5]/20 bg-[#07080a]/85 text-[#f0f2f5] transition hover:border-[#e8b95c] hover:text-[#e8b95c] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Playback / Frame Header */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#f0f2f5]/10 bg-[#07080a]">
          {directVideo ? (
            <video
              src={work.videoUrl}
              poster={work.stillUrl || undefined}
              controls
              playsInline
              className="h-full w-full bg-black object-contain"
            />
          ) : embedUrl ? (
            <iframe
              src={embedUrl}
              title={work.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : work.stillUrl ? (
            <>
              <img
                src={work.stillUrl}
                alt={work.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e12] via-transparent to-black/35" />
              {work.videoUrl && (
                <a
                  href={work.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <span className="inline-flex items-center gap-2 rounded-sm border border-[#e8b95c] bg-black/75 px-6 py-3 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#e8b95c] transition group-hover:bg-[#e8b95c] group-hover:text-[#07080a]">
                    <Play className="h-3.5 w-3.5 fill-current" /> Play Clip
                  </span>
                </a>
              )}
            </>
          ) : (
            <div className="viewfinder-grid flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#121620] via-[#0c0e12] to-[#07080a] p-8 text-center">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#e8b95c]">
                {work.aspectRatio} · {work.fpsAndShutter}
              </p>
              <h3 className="mt-3 text-4xl md:text-5xl font-medium tracking-tight text-[#f0f2f5]">
                {work.title}
              </h3>
              <p className="mt-3 font-mono-tech text-xs text-[#8b929e]">
                {work.camera} · {work.lenses}
              </p>
            </div>
          )}
        </div>

        {/* Spec Sheet Body */}
        <div className="p-6 md:p-10 space-y-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#f0f2f5]/10 pb-6">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#e8b95c]">
                {work.category} / {work.year} / {work.clientOrProduction}
              </p>
              <h2 className="mt-2 text-3xl md:text-5xl font-medium tracking-tight text-[#f0f2f5]">
                {work.title}
              </h2>
              <p className="mt-2 text-sm text-[#8b929e]">
                Role: <span className="text-[#f0f2f5]">{work.role}</span>
                {work.director ? (
                  <>
                    {" "}
                    · Director:{" "}
                    <span className="text-[#f0f2f5]">{work.director}</span>
                  </>
                ) : null}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-sm border border-[#f0f2f5]/15 px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8b929e]">
              <Clock className="h-3.5 w-3.5 text-[#e8b95c]" /> {work.runtime}
            </div>
          </div>

          {/* Camera Technical Telemetry Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SpecCard
              icon={<Camera className="h-3.5 w-3.5 text-[#e8b95c]" />}
              label="Camera Body"
              value={work.camera}
            />
            <SpecCard
              icon={<Aperture className="h-3.5 w-3.5 text-[#e8b95c]" />}
              label="Optics / Lenses"
              value={work.lenses}
            />
            <SpecCard
              icon={<Clock className="h-3.5 w-3.5 text-[#e8b95c]" />}
              label="Format / Exposure"
              value={`${work.aspectRatio} · ${work.fpsAndShutter}`}
            />
            <SpecCard
              icon={<Palette className="h-3.5 w-3.5 text-[#e8b95c]" />}
              label="Color Pipeline"
              value={work.colorPipeline}
            />
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h4 className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#e8b95c] mb-2">
                  Visual Summary
                </h4>
                <p className="text-base leading-relaxed text-[#f0f2f5]/90">
                  {work.logline}
                </p>
              </div>
              {work.lightingNotes && (
                <div className="border-l-2 border-[#e8b95c] pl-5 py-1">
                  <h4 className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#e8b95c] mb-2">
                    Lighting &amp; Grip Notes
                  </h4>
                  <p className="text-sm leading-relaxed text-[#8b929e]">
                    {work.lightingNotes}
                  </p>
                </div>
              )}
            </div>

            <div>
              <h4 className="font-mono-tech text-[10px] uppercase tracking-[0.24em] text-[#8b929e] mb-3">
                Camera &amp; Crew Credits
              </h4>
              <div className="divide-y divide-[#f0f2f5]/10 border-t border-b border-[#f0f2f5]/10">
                {work.credits.map((credit, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 py-2 text-xs"
                  >
                    <span className="text-[#8b929e]">{credit.role}</span>
                    <span className="text-[#f0f2f5] text-right">
                      {credit.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SpecCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-sm border border-[#f0f2f5]/10 bg-[#090b0f] p-4">
      <div className="flex items-center gap-2 font-mono-tech text-[9px] uppercase tracking-[0.22em] text-[#8b929e] mb-1.5">
        {icon}
        {label}
      </div>
      <p className="font-mono-tech text-xs text-[#f0f2f5] leading-snug">
        {value || "—"}
      </p>
    </div>
  );
}
