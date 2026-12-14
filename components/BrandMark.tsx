import React from "react";

const SVG_TRANSITION: React.CSSProperties = {
  transition: "fill 500ms cubic-bezier(0.22, 1, 0.36, 1), stroke 500ms cubic-bezier(0.22, 1, 0.36, 1)",
};

export function BrandMark({
  className = "w-6 h-6",
  color = "currentColor",
  accent = "#7fc8ff",
}: {
  className?: string;
  color?: string;
  accent?: string;
}) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Original 4-node synaptic petal convergence mark */}
      <path
        d="M5 6.5C5 4.567 6.567 3 8.5 3H11.5V11.5H8.5C6.567 11.5 5 9.933 5 8V6.5Z"
        fill={color}
        style={SVG_TRANSITION}
      />
      <path
        d="M16.5 3H19.5C21.433 3 23 4.567 23 6.5V8C23 9.933 21.433 11.5 19.5 11.5H16.5V3Z"
        fill={accent}
        style={SVG_TRANSITION}
      />
      <path
        d="M5 20C5 18.067 6.567 16.5 8.5 16.5H11.5V25H8.5C6.567 25 5 23.433 5 21.5V20Z"
        fill={accent}
        style={SVG_TRANSITION}
      />
      <path
        d="M16.5 16.5H19.5C21.433 16.5 23 18.067 23 20V21.5C23 23.433 21.433 25 19.5 25H16.5V16.5Z"
        fill={color}
        style={SVG_TRANSITION}
      />
      <circle cx="14" cy="14" r="3.2" fill={accent} style={SVG_TRANSITION} />
      <path
        d="M11.5 11.5L16.5 16.5M16.5 11.5L11.5 16.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        style={SVG_TRANSITION}
      />
    </svg>
  );
}
