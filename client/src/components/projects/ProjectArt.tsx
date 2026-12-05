/**
 * Custom inline-SVG illustrations — one per project, each with its own visual
 * language. No stock art, no emoji, no external images.
 */

type ArtProps = { accent: string; className?: string };

/* ── 01 · CLARA — cleaning kit: bottles, spray, bubbles ─────────────────── */
export function ClaraArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 320 220" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="clara-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* shelf line */}
      <path d="M18 186h284" stroke={accent} strokeWidth="2" strokeLinecap="round" />

      {/* spray bottle */}
      <g>
        <rect x="52" y="86" width="46" height="100" rx="9" fill="url(#clara-glass)" stroke={accent} strokeWidth="2" />
        <rect x="66" y="66" width="18" height="22" rx="3" fill="none" stroke={accent} strokeWidth="2" />
        <path d="M84 70h20l6-8" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        <path d="M60 118h30M60 132h30M60 146h20" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      </g>

      {/* tall bottle */}
      <g>
        <rect x="126" y="62" width="52" height="124" rx="10" fill="url(#clara-glass)" stroke={accent} strokeWidth="2" />
        <rect x="140" y="44" width="24" height="20" rx="4" fill="none" stroke={accent} strokeWidth="2" />
        <circle cx="152" cy="112" r="15" stroke={accent} strokeWidth="1.8" opacity="0.7" />
        <path d="M152 100v24M140 112h24" stroke={accent} strokeWidth="1.6" opacity="0.5" />
      </g>

      {/* small bottle */}
      <g>
        <rect x="204" y="112" width="42" height="74" rx="8" fill="url(#clara-glass)" stroke={accent} strokeWidth="2" />
        <rect x="216" y="96" width="18" height="18" rx="3" fill="none" stroke={accent} strokeWidth="2" />
      </g>

      {/* cloth */}
      <path
        d="M258 186c0-16 8-26 20-26s20 10 20 26z"
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* bubbles */}
      <circle cx="112" cy="52" r="7" stroke={accent} strokeWidth="1.6" opacity="0.8" />
      <circle cx="196" cy="40" r="5" stroke={accent} strokeWidth="1.6" opacity="0.6" />
      <circle cx="238" cy="66" r="9" stroke={accent} strokeWidth="1.6" opacity="0.45" />
      <circle cx="86" cy="34" r="4" stroke={accent} strokeWidth="1.6" opacity="0.5" />
    </svg>
  );
}

/* ── 02 · CHIN AI — friendly robot + floating chat windows ──────────────── */
export function ChinArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 320 220" className={className} fill="none" aria-hidden="true">
      {/* floating interface windows */}
      <g opacity="0.9">
        <rect x="14" y="26" width="104" height="62" rx="8" stroke={accent} strokeWidth="1.8" />
        <path d="M26 44h58M26 56h74M26 68h44" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      </g>
      <g opacity="0.9">
        <rect x="206" y="18" width="100" height="54" rx="8" stroke={accent} strokeWidth="1.8" />
        <path d="M218 34h52M218 46h70M218 58h34" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
      </g>

      {/* the robot */}
      <g>
        {/* antenna */}
        <path d="M160 44v-14" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="160" cy="26" r="5" fill={accent} />
        {/* head */}
        <rect x="122" y="44" width="76" height="62" rx="16" stroke={accent} strokeWidth="2.6" />
        {/* eyes */}
        <circle cx="144" cy="72" r="6" fill={accent} />
        <circle cx="176" cy="72" r="6" fill={accent} />
        {/* smile */}
        <path d="M146 90c6 6 22 6 28 0" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        {/* body */}
        <rect x="132" y="114" width="56" height="52" rx="12" stroke={accent} strokeWidth="2.6" />
        <path d="M148 132h24M148 144h16" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        {/* arms */}
        <path d="M132 128H112v22" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M188 128h20v22" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* miniature chat interface */}
      <g>
        <rect x="60" y="150" width="200" height="56" rx="10" stroke={accent} strokeWidth="1.8" />
        <rect x="72" y="162" width="86" height="14" rx="7" fill={accent} opacity="0.22" />
        <rect x="72" y="182" width="120" height="12" rx="6" stroke={accent} strokeWidth="1.4" opacity="0.6" />
        <circle cx="240" cy="178" r="12" stroke={accent} strokeWidth="1.8" />
        <path d="M235 178h10M240 173v10" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* subject labels */}
      <g opacity="0.75">
        <rect x="20" y="104" width="52" height="18" rx="9" stroke={accent} strokeWidth="1.4" />
        <rect x="248" y="88" width="58" height="18" rx="9" stroke={accent} strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/* ── 03 · MORNI — dashboard + LCD device + morning timeline ─────────────── */
export function MorniArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 320 220" className={className} fill="none" aria-hidden="true">
      {/* dashboard window */}
      <g>
        <rect x="16" y="24" width="150" height="104" rx="10" stroke={accent} strokeWidth="2" />
        <path d="M16 44h150" stroke={accent} strokeWidth="1.6" opacity="0.6" />
        <circle cx="28" cy="34" r="3" fill={accent} opacity="0.8" />
        <circle cx="40" cy="34" r="3" fill={accent} opacity="0.5" />
        {/* mini chart */}
        <path
          d="M30 108l20-18 18 12 20-26 18 16 20-22"
          stroke={accent}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M30 60h44M30 72h30" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.5" />
      </g>

      {/* the device: board + LCD */}
      <g>
        <rect x="188" y="52" width="116" height="86" rx="10" stroke={accent} strokeWidth="2.4" />
        {/* LCD screen */}
        <rect x="202" y="66" width="88" height="40" rx="4" fill={accent} opacity="0.16" stroke={accent} strokeWidth="1.8" />
        <path d="M212 80h30M212 92h48" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        {/* pins */}
        <path
          d="M200 138v10M212 138v10M224 138v10M236 138v10M248 138v10M260 138v10M272 138v10M284 138v10"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* wifi arcs */}
        <path d="M246 40a22 22 0 0 1 22 22" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        <path d="M246 30a32 32 0 0 1 32 32" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      </g>

      {/* morning timeline */}
      <g>
        <path d="M24 176h272" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <circle cx="60" cy="176" r="6" fill={accent} />
        <circle cx="140" cy="176" r="6" stroke={accent} strokeWidth="2" />
        <circle cx="220" cy="176" r="6" stroke={accent} strokeWidth="2" />
        <circle cx="288" cy="176" r="6" stroke={accent} strokeWidth="2" opacity="0.5" />
        <path d="M60 162v-8M140 162v-8M220 162v-8" stroke={accent} strokeWidth="1.6" opacity="0.6" />
      </g>
    </svg>
  );
}

/* ── 04 · MORNING KIT — warm sunrise, softer language ───────────────────── */
export function MorningKitArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 320 220" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mk-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.5" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* horizon */}
      <path d="M12 150h296" stroke={accent} strokeWidth="2" strokeLinecap="round" />

      {/* sun */}
      <circle cx="160" cy="150" r="52" fill="url(#mk-sun)" stroke={accent} strokeWidth="2" />
      <path d="M160 150V98" stroke={accent} strokeWidth="1.6" opacity="0.4" />

      {/* rays */}
      <g stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M160 74v-16" />
        <path d="M112 92l-12-12" />
        <path d="M208 92l12-12" />
        <path d="M92 150H76" />
        <path d="M228 150h16" />
      </g>

      {/* hills */}
      <path d="M12 150c34-30 62-30 96 0" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M212 150c34-30 62-30 96 0" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.55" />

      {/* cup */}
      <g>
        <path d="M132 186h56v-14h-56z" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
        <path d="M188 176h10a8 8 0 0 1 0 16h-10" stroke={accent} strokeWidth="2" />
        <path d="M146 164c0-6 6-6 6-12M162 164c0-6 6-6 6-12" stroke={accent} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
      </g>
    </svg>
  );
}

export const PROJECT_ART = {
  clara: ClaraArt,
  chin: ChinArt,
  morni: MorniArt,
  morningkit: MorningKitArt,
} as const;
