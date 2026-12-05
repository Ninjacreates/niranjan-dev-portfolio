/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE N-ORBIT MARK
 *
 *  Two strong, slightly rounded vertical strokes form the outer structure of
 *  the letter N. A sharp diagonal connects them and runs past the upper-right
 *  edge. A thin orbital curve sweeps around the upper-right of the N, ending in
 *  a small orange node. A tiny lime square is the terminal / coding accent.
 *
 *  Everything is inline vector — no image files, no external requests.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const BRAND = {
  orange: "#D97757",
  lime: "#D7FF2E",
  blue: "#527BFF",
  cyan: "#79D8E8",
  ink: "#0C0C0B",
  ivory: "#F4F0E8",
} as const;

type MarkProps = {
  size?: number;
  className?: string;
  /** "dark" = for dark backgrounds (default), "light" = for ivory backgrounds. */
  tone?: "dark" | "light";
  /** Animate the orbital node + draw-on reveal. */
  animated?: boolean;
  title?: string;
};

/**
 * The mark itself. `tone` swaps the stroke colour so it reads on either
 * background; the orange node and lime accent stay constant — they are the
 * brand.
 */
export function LogoMark({
  size = 40,
  className = "",
  tone = "dark",
  animated = false,
  title,
}: MarkProps) {
  const stroke = tone === "dark" ? BRAND.ivory : BRAND.ink;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ display: "block", overflow: "visible" }}
    >
      {title ? <title>{title}</title> : null}

      {/* ── the N: two rounded verticals + a sharp diagonal ── */}
      <g
        stroke={stroke}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* left vertical */}
        <path d="M15 50.5V15.5" />
        {/* right vertical */}
        <path d="M45 50.5V15.5" />
        {/* the diagonal — sharp, and it runs past the upper-right edge */}
        <path d="M15 15.5L45 50.5" strokeLinecap="butt" />
      </g>

      {/* the diagonal's overshoot, drawn separately so it can be sharp */}
      <path
        d="M45 50.5L52.5 59"
        stroke={stroke}
        strokeWidth="7.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* ── the orbit: a thin curve sweeping the upper-right of the N ── */}
      <path
        d="M33 12.5C44.5 6.5 58 9.5 60 18.5C61.6 25.8 55 31.5 46.5 32.5"
        stroke={BRAND.orange}
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
        className={animated ? "nmark-orbit" : undefined}
      />

      {/* the node at the end of the orbital path */}
      <circle
        cx="46.5"
        cy="32.5"
        r="3.6"
        fill={BRAND.orange}
        className={animated ? "nmark-node" : undefined}
      />

      {/* ── the terminal accent: a tiny lime square ── */}
      <rect
        x="9.5"
        y="46.5"
        width="6.4"
        height="6.4"
        fill={BRAND.lime}
        className={animated ? "nmark-accent" : undefined}
      />
    </svg>
  );
}

/**
 * The wordmark: NIRANJAN set in the display face, with the descriptor and the
 * grade mark. Used in the nav and the footer.
 */
export function Wordmark({
  tone = "dark",
  showDescriptor = true,
  className = "",
}: {
  tone?: "dark" | "light";
  showDescriptor?: boolean;
  className?: string;
}) {
  return (
    <span className={`wordmark ${tone === "light" ? "wordmark--light" : ""} ${className}`}>
      <span className="wordmark-name">NIRANJAN</span>
      {showDescriptor ? (
        <span className="wordmark-meta">
          <span className="wordmark-descriptor">CREATIVE DEVELOPER</span>
          <span className="wordmark-sep" aria-hidden="true">
            /
          </span>
          <span className="wordmark-grade">09</span>
        </span>
      ) : null}
    </span>
  );
}

/** The full lockup: mark + wordmark, as used in the nav. */
export function Logo({
  size = 30,
  tone = "dark",
  showDescriptor = false,
  className = "",
}: {
  size?: number;
  tone?: "dark" | "light";
  showDescriptor?: boolean;
  className?: string;
}) {
  return (
    <span className={`logo-lockup ${className}`}>
      <LogoMark size={size} tone={tone} />
      <Wordmark tone={tone} showDescriptor={showDescriptor} />
    </span>
  );
}

export default Logo;
