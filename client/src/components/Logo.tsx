/**
 * The portfolio mark: an angular, skewed "N" monogram.
 * Used in the nav, the footer, and as the favicon (see client/public/favicon.svg).
 */
export function Logo({ size = 30, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 30 30"
      aria-hidden="true"
      className={className}
      style={{ display: "block" }}
    >
      <g transform="skewX(-10) translate(3 0)">
        <path d="M2 2h26v8H11v4h13v7H11v7H2z" fill="currentColor" />
      </g>
    </svg>
  );
}
