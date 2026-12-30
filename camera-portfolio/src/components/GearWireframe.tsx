"use client";

import React from "react";
import type { GearCategory } from "@/types/dop";

/**
 * Technical CAD / Blueprint wireframe SVG illustrations for Camera Kit items.
 * Automatically picks detailed vector schematic by item name or category.
 */
export function GearWireframe({
  category,
  name,
  large = false,
}: {
  category: GearCategory;
  name: string;
  large?: boolean;
}) {
  const lower = name.toLowerCase();
  const isSoftware =
    lower.includes("resolve") ||
    lower.includes("premiere") ||
    lower.includes("after effects");
  const isTripod = lower.includes("tripod") || lower.includes("sachtler");
  const isFilter =
    lower.includes("filter") ||
    lower.includes("pro-mist") ||
    lower.includes("glimmer");

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-sm border border-[#f4f1ec]/[0.07] bg-[#08080a] ${
        large ? "h-64 sm:h-72" : "h-28"
      }`}
    >
      {/* Subtle blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(200,169,107,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(200,169,107,0.12) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Corner registration ticks */}
      <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#c8a96b]/45" />
      <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#c8a96b]/45" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#c8a96b]/45" />
      <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#c8a96b]/45" />

      <svg
        viewBox="0 0 260 110"
        fill="none"
        className={`relative z-10 w-auto transition duration-500 ${
          large
            ? "h-48 sm:h-56 text-[#e0c790] drop-shadow-[0_0_16px_rgba(200,169,107,0.38)]"
            : "h-24 text-[#c8a96b]/70 group-hover:text-[#e0c790] group-hover:drop-shadow-[0_0_8px_rgba(200,169,107,0.35)]"
        }`}
        aria-hidden="true"
      >
        {category === "Cameras" && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Top handle */}
            <path d="M88 26 L88 18 L146 18 L146 26" />
            <line x1="98" y1="22" x2="136" y2="22" opacity="0.5" />
            {/* Camera Body */}
            <rect x="76" y="28" width="96" height="54" rx="4" />
            <rect x="82" y="34" width="38" height="24" rx="1.5" opacity="0.45" />
            {/* Control dials */}
            <circle cx="136" cy="40" r="4" opacity="0.6" />
            <circle cx="152" cy="40" r="3" opacity="0.6" />
            <line x1="130" y1="54" x2="160" y2="54" opacity="0.4" />
            <line x1="130" y1="60" x2="152" y2="60" opacity="0.4" />
            {/* Battery back */}
            <rect x="64" y="34" width="12" height="42" rx="2" strokeDasharray="3 2" opacity="0.7" />
            {/* Lens barrel + mount */}
            <rect x="172" y="38" width="12" height="34" />
            <rect x="184" y="32" width="28" height="46" rx="1.5" />
            <line x1="192" y1="32" x2="192" y2="78" opacity="0.45" />
            <line x1="200" y1="32" x2="200" y2="78" opacity="0.45" />
            {/* Matte box */}
            <polygon points="212,34 226,26 226,84 212,76" opacity="0.85" />
            {/* Rods */}
            <line x1="90" y1="88" x2="218" y2="88" opacity="0.55" />
            {/* Baseplate */}
            <rect x="82" y="82" width="84" height="8" rx="1" opacity="0.6" />
          </g>
        )}

        {category === "Lenses & Optics" && !isFilter && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Optical axis */}
            <line x1="20" y1="55" x2="240" y2="55" strokeDasharray="4 4" opacity="0.3" />
            {/* PL Mount */}
            <rect x="62" y="34" width="16" height="42" rx="1" />
            {/* Focus ring with gear teeth */}
            <rect x="78" y="26" width="54" height="58" rx="2" />
            {[86, 94, 102, 110, 118, 126].map((x) => (
              <line key={x} x1={x} y1="26" x2={x} y2="34" opacity="0.6" />
            ))}
            {[86, 94, 102, 110, 118, 126].map((x) => (
              <line key={x} x1={x} y1="76" x2={x} y2="84" opacity="0.6" />
            ))}
            {/* Iris ring */}
            <rect x="132" y="29" width="28" height="52" />
            <line x1="140" y1="29" x2="140" y2="81" opacity="0.45" />
            <line x1="152" y1="29" x2="152" y2="81" opacity="0.45" />
            {/* Front element housing */}
            <path d="M160 22 L198 18 L198 92 L160 88 Z" />
            <path d="M198 22 Q208 55 198 88" opacity="0.65" />
            {/* Distance ticks */}
            <line x1="88" y1="50" x2="122" y2="50" opacity="0.5" />
            <circle cx="105" cy="55" r="2" fill="currentColor" opacity="0.7" />
          </g>
        )}

        {category === "Lenses & Optics" && isFilter && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* 4x5.65 glass tray */}
            <rect x="66" y="20" width="128" height="70" rx="3" />
            <rect x="74" y="28" width="112" height="54" rx="1" strokeDasharray="3 3" opacity="0.6" />
            {/* Diagonal glass sheen lines */}
            <line x1="84" y1="76" x2="128" y2="32" opacity="0.45" />
            <line x1="100" y1="76" x2="144" y2="32" opacity="0.25" />
            <text
              x="130"
              y="60"
              textAnchor="middle"
              fill="currentColor"
              fontSize="9"
              opacity="0.75"
              fontFamily="monospace"
            >
              4 × 5.65 DIFF
            </text>
          </g>
        )}

        {category === "Support & Movement" && isTripod && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Fluid head + handle */}
            <rect x="114" y="22" width="32" height="16" rx="2" />
            <line x1="114" y1="28" x2="72" y2="42" />
            <line x1="72" y1="42" x2="62" y2="42" strokeWidth="2" />
            {/* Quick release plate */}
            <rect x="108" y="16" width="44" height="6" rx="1" opacity="0.75" />
            {/* Bowl */}
            <path d="M118 38 L142 38 L136 48 L124 48 Z" />
            {/* Carbon legs */}
            <line x1="126" y1="48" x2="84" y2="98" />
            <line x1="130" y1="48" x2="130" y2="98" />
            <line x1="134" y1="48" x2="176" y2="98" />
            {/* Mid spreader */}
            <line x1="102" y1="76" x2="158" y2="76" strokeDasharray="3 2" opacity="0.6" />
          </g>
        )}

        {category === "Support & Movement" && !isTripod && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Gimbal top arm */}
            <path d="M100 32 L100 62 L152 62 L152 38" />
            {/* Mini camera inside gimbal */}
            <rect x="110" y="34" width="32" height="20" rx="2" />
            <rect x="142" y="39" width="8" height="10" />
            {/* Roll / yaw motors */}
            <circle cx="100" cy="46" r="5" />
            <circle cx="152" cy="46" r="5" />
            <circle cx="126" cy="68" r="6" />
            {/* Dual grip handles */}
            <line x1="70" y1="72" x2="182" y2="72" opacity="0.65" />
            <rect x="64" y="68" width="6" height="28" rx="2" />
            <rect x="182" y="68" width="6" height="28" rx="2" />
            {/* Center battery grip */}
            <rect x="121" y="74" width="10" height="26" rx="2" />
          </g>
        )}

        {category === "Lighting & Grip" && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Lamp stand */}
            <line x1="88" y1="68" x2="88" y2="98" />
            <line x1="88" y1="92" x2="66" y2="100" opacity="0.65" />
            <line x1="88" y1="92" x2="110" y2="100" opacity="0.65" />
            {/* COB head body */}
            <rect x="68" y="34" width="44" height="30" rx="3" />
            <rect x="60" y="40" width="8" height="18" rx="1" opacity="0.6" />
            {/* Bowens reflector + softbox */}
            <polygon points="112,38 148,18 148,80 112,60" />
            {/* Light rays */}
            <line x1="154" y1="30" x2="210" y2="16" strokeDasharray="3 4" opacity="0.55" />
            <line x1="154" y1="49" x2="220" y2="49" strokeDasharray="3 4" opacity="0.7" />
            <line x1="154" y1="68" x2="210" y2="82" strokeDasharray="3 4" opacity="0.55" />
            {/* LED Tube accent */}
            <rect x="176" y="88" width="58" height="6" rx="3" opacity="0.55" />
          </g>
        )}

        {category === "Monitoring & Workflow" && isSoftware && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* NLE Timeline + Color wheels */}
            <rect x="34" y="14" width="192" height="82" rx="4" />
            <line x1="34" y1="54" x2="226" y2="54" opacity="0.5" />
            {/* Lift / Gamma / Gain wheels */}
            <circle cx="82" cy="34" r="12" opacity="0.75" />
            <circle cx="130" cy="34" r="12" opacity="0.9" />
            <circle cx="178" cy="34" r="12" opacity="0.75" />
            <circle cx="82" cy="34" r="2" fill="currentColor" />
            <circle cx="134" cy="30" r="2" fill="currentColor" />
            <circle cx="174" cy="37" r="2" fill="currentColor" />
            {/* Timeline tracks */}
            <rect x="46" y="62" width="54" height="7" rx="1" opacity="0.7" />
            <rect x="104" y="62" width="70" height="7" rx="1" opacity="0.55" />
            <rect x="178" y="62" width="34" height="7" rx="1" opacity="0.75" />
            <rect x="46" y="74" width="90" height="6" rx="1" opacity="0.45" />
            <rect x="140" y="74" width="60" height="6" rx="1" opacity="0.6" />
            <rect x="46" y="84" width="166" height="4" rx="1" opacity="0.3" />
            {/* Playhead */}
            <line x1="126" y1="54" x2="126" y2="94" strokeWidth="1.6" />
          </g>
        )}

        {category === "Monitoring & Workflow" && !isSoftware && (
          <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            {/* 7-inch Field Monitor */}
            <rect x="48" y="18" width="164" height="74" rx="4" />
            <rect x="56" y="26" width="148" height="58" rx="1" opacity="0.55" />
            {/* Antennas */}
            <line x1="72" y1="18" x2="72" y2="6" />
            <line x1="188" y1="18" x2="188" y2="6" />
            {/* False color / Waveform bars inside screen */}
            <path
              d="M66 72 L78 58 L92 66 L108 42 L124 62 L140 48 L156 64 L172 38 L194 56"
              opacity="0.85"
            />
            <line x1="64" y1="36" x2="88" y2="36" opacity="0.5" />
            <text
              x="194"
              y="38"
              textAnchor="end"
              fill="currentColor"
              fontSize="7"
              opacity="0.7"
              fontFamily="monospace"
            >
              REC.709
            </text>
          </g>
        )}
      </svg>

      {/* Tiny blueprint label */}
      <span className="pointer-events-none absolute bottom-1.5 right-3 font-mono-tech text-[8px] uppercase tracking-[0.22em] text-[#57544f]">
        CAD // {category.split(" ")[0].toUpperCase()}
      </span>
    </div>
  );
}
