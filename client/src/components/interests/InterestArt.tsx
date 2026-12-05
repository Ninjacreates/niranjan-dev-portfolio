/**
 * Interest graphics — five genuinely different treatments, not five cards.
 */

type ArtProps = { accent: string; className?: string };

/* SPACE — an orbital diagram with a star chart */
export function SpaceArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 300 200" className={className} fill="none" aria-hidden="true">
      <circle cx="150" cy="100" r="26" fill={accent} opacity="0.18" stroke={accent} strokeWidth="2" />
      <ellipse cx="150" cy="100" rx="118" ry="46" stroke={accent} strokeWidth="1.6" opacity="0.55" />
      <ellipse cx="150" cy="100" rx="86" ry="76" stroke={accent} strokeWidth="1.4" opacity="0.35" transform="rotate(24 150 100)" />
      <ellipse cx="150" cy="100" rx="140" ry="30" stroke={accent} strokeWidth="1.2" opacity="0.25" transform="rotate(-14 150 100)" />
      <circle cx="268" cy="100" r="5" fill={accent} />
      <circle cx="64" cy="72" r="3.4" fill={accent} opacity="0.8" />
      <circle cx="196" cy="176" r="3" fill={accent} opacity="0.6" />
      <g stroke={accent} strokeWidth="1.4" opacity="0.5">
        <path d="M22 30h10M27 25v10" />
        <path d="M262 34h8M266 30v8" />
        <path d="M40 168h8M44 164v8" />
      </g>
    </svg>
  );
}

/* CODING — a terminal with a live cursor */
export function CodingArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 300 200" className={className} fill="none" aria-hidden="true">
      <rect x="18" y="26" width="264" height="148" rx="10" stroke={accent} strokeWidth="2" />
      <path d="M18 50h264" stroke={accent} strokeWidth="1.6" opacity="0.6" />
      <circle cx="34" cy="38" r="3.4" fill={accent} opacity="0.85" />
      <circle cx="48" cy="38" r="3.4" fill={accent} opacity="0.55" />
      <circle cx="62" cy="38" r="3.4" fill={accent} opacity="0.3" />
      <g stroke={accent} strokeWidth="2" strokeLinecap="round">
        <path d="M38 74h14l10 10-10 10H38" />
        <path d="M74 74h44" opacity="0.7" />
        <path d="M74 94h72" opacity="0.5" />
        <path d="M74 114h30" opacity="0.7" />
        <path d="M38 134h96" opacity="0.4" />
      </g>
      <rect x="140" y="128" width="12" height="14" fill={accent} className="art-cursor" />
      <path d="M196 74h56M196 94h40M196 114h64" stroke={accent} strokeWidth="1.6" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

/* ROBOTICS — a circuit diagram */
export function RoboticsArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 300 200" className={className} fill="none" aria-hidden="true">
      <g stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 60h60v40h50" />
        <path d="M40 140h60v-40" />
        <path d="M150 100h50v-40h60" />
        <path d="M200 100v40h60" />
      </g>
      <g fill={accent}>
        <circle cx="40" cy="60" r="5" />
        <circle cx="40" cy="140" r="5" />
        <circle cx="260" cy="60" r="5" />
        <circle cx="260" cy="140" r="5" />
      </g>
      {/* the chip */}
      <rect x="118" y="76" width="64" height="48" rx="6" stroke={accent} strokeWidth="2.4" />
      <path d="M132 90h36M132 102h24" stroke={accent} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
      <g stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.8">
        <path d="M126 76v-10M142 76v-10M158 76v-10M174 76v-10" />
        <path d="M126 124v10M142 124v10M158 124v10M174 124v10" />
      </g>
      <circle cx="150" cy="100" r="3" fill={accent} className="art-pulse" />
    </svg>
  );
}

/* PUBLIC SPEAKING — animated sound waves */
export function SpeakingArt({ accent, className = "" }: ArtProps) {
  const bars = [18, 34, 54, 78, 96, 78, 54, 34, 18];
  return (
    <svg viewBox="0 0 300 200" className={className} fill="none" aria-hidden="true">
      <g fill={accent}>
        {bars.map((h, i) => (
          <rect
            key={i}
            x={54 + i * 22}
            y={100 - h / 2}
            width="9"
            height={h}
            rx="4.5"
            className="art-wave"
            style={{ animationDelay: `${i * 90}ms` }}
          />
        ))}
      </g>
      <path d="M30 100h14M256 100h14" stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

/* MUN — a diplomatic globe with coordinate markers */
export function MunArt({ accent, className = "" }: ArtProps) {
  return (
    <svg viewBox="0 0 300 200" className={className} fill="none" aria-hidden="true">
      <circle cx="150" cy="100" r="66" stroke={accent} strokeWidth="2" />
      <ellipse cx="150" cy="100" rx="26" ry="66" stroke={accent} strokeWidth="1.4" opacity="0.6" />
      <ellipse cx="150" cy="100" rx="52" ry="66" stroke={accent} strokeWidth="1.2" opacity="0.35" />
      <path d="M84 100h132M92 72h116M92 128h116" stroke={accent} strokeWidth="1.4" opacity="0.5" />
      {/* coordinate markers */}
      <g>
        <path d="M150 34v-14" stroke={accent} strokeWidth="1.6" />
        <circle cx="150" cy="16" r="4" fill={accent} />
        <path d="M216 100h16" stroke={accent} strokeWidth="1.6" />
        <circle cx="238" cy="100" r="4" fill={accent} />
        <path d="M84 100H68" stroke={accent} strokeWidth="1.6" />
        <circle cx="62" cy="100" r="4" fill={accent} />
      </g>
      {/* speech wave */}
      <g stroke={accent} strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <path d="M244 60a30 30 0 0 1 0 40" />
        <path d="M256 50a46 46 0 0 1 0 60" opacity="0.5" />
      </g>
    </svg>
  );
}

export const INTEREST_ART = {
  space: SpaceArt,
  coding: CodingArt,
  robotics: RoboticsArt,
  speaking: SpeakingArt,
  mun: MunArt,
} as const;
