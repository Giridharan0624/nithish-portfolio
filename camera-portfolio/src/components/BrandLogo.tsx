import React from "react";

export function BrandLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="26"
        stroke="#f4f1ec"
        strokeOpacity="0.24"
        strokeWidth="2.2"
      />
      <line
        x1="32"
        y1="2"
        x2="32"
        y2="9"
        stroke="#c8a96b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="32"
        y1="55"
        x2="32"
        y2="62"
        stroke="#c8a96b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="2"
        y1="32"
        x2="9"
        y2="32"
        stroke="#c8a96b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="55"
        y1="32"
        x2="62"
        y2="32"
        stroke="#c8a96b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <polygon
        points="32,15 47,23.5 47,40.5 32,49 17,40.5 17,23.5"
        stroke="#c8a96b"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <polygon points="27.5,24.5 40.5,32 27.5,39.5" fill="#f4f1ec" />
      <circle cx="49" cy="15" r="3.2" fill="#e04f33" />
    </svg>
  );
}
