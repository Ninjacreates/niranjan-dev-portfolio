import { useEffect, useRef, useState, lazy, Suspense, useCallback } from "react";
import { LogoMark } from "@/components/branding/Logo";
import AnimatedContent from "@/components/react-bits/AnimatedContent";
import PillNav from "@/components/react-bits/PillNav";
import ScrollExpand from "@/components/react-bits/ScrollExpand";
import Strands from "@/components/react-bits/Strands";
import RippleGrid from "@/components/react-bits/RippleGrid";
import ParticleText from "@/components/react-bits/ParticleText";
import { LiquidGlassPanel } from "@/components/ui/LiquidGlassPanel";
import { PROJECT_ART } from "@/components/projects/ProjectArt";
import { INTEREST_ART } from "@/components/interests/InterestArt";
import { AGENTS, installSwarmControls, triggerCursorSwarm, replayCursorSwarm, stopCursorSwarm } from "@/components/swarm/swarmEngine";
import {
  profile,
  hero,
  marquee,
  projects,
  interests,
  mun,
  wishlist,
  timeline,
  about,
  contact,
  nav,
  type Project,
} from "@/content";

const HeroScene = lazy(() => import("@/components/hero/HeroScene"));


type ThemeId = "liquid-glass" | "neo-brutalism" | "dot-matrix" | "retro-futurism" | "neo-swiss";

const THEME_OPTIONS: { id: ThemeId; label: string; description: string }[] = [
  { id: "liquid-glass", label: "Liquid Glass", description: "The original kinetic studio look" },
  { id: "neo-brutalism", label: "Neo-brutalism", description: "Bold blocks, hard edges, loud contrast" },
  { id: "dot-matrix", label: "Dot Matrix", description: "A technical grid with electric accents" },
  { id: "retro-futurism", label: "Retro Futurism", description: "Warm paper, sunset tones, orbit lines" },
  { id: "neo-swiss", label: "Neo-Swiss", description: "Editorial white space and signal red" },
];

function ThemeSwitcher({
  theme,
  onThemeChange,
}: {
  theme: ThemeId;
  onThemeChange: (nextTheme: ThemeId) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="theme-switcher" ref={rootRef}>
      <button
        type="button"
        className="theme-toggle"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
        title="Change the portfolio's entire visual style"
      >
        <span className="theme-toggle-orb" aria-hidden="true" />
        <span className="theme-toggle-label">STYLE</span>
        <span className="theme-toggle-chevron" aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <div className="theme-menu" role="dialog" aria-label="Choose portfolio appearance">
          <div className="theme-menu-heading">
            <div><span className="mono">APPEARANCE / 05</span><strong>Change the whole canvas.</strong></div>
            <button type="button" className="theme-menu-close" onClick={() => setOpen(false)} aria-label="Close appearance menu">×</button>
          </div>
          <div className="theme-options">
            {THEME_OPTIONS.map((option, index) => (
              <button
                type="button"
                key={option.id}
                className={`theme-option${theme === option.id ? " is-active" : ""}`}
                data-theme-option={option.id}
                aria-pressed={theme === option.id}
                onClick={() => {
                  onThemeChange(option.id);
                  setOpen(false);
                }}
              >
                <span className="theme-option-swatch" aria-hidden="true"><i /><i /><i /></span>
                <span className="theme-option-copy"><strong>{option.label}</strong><small>{option.description}</small></span>
                <span className="theme-option-index mono">0{index + 1}</span>
                {theme === option.id ? <span className="theme-option-check" aria-label="Selected">✓</span> : null}
              </button>
            ))}
          </div>
          <span className="theme-menu-foot mono">YOUR CHOICE IS SAVED ON THIS DEVICE</span>
        </div>
      ) : null}
    </div>
  );
}

/* ── scroll reveal ──────────────────────────────────────────────────────── */

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nodes = el.matches(".reveal")
      ? [el]
      : Array.from(el.querySelectorAll<HTMLElement>(".reveal"));
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const t = entry.target as HTMLElement;
            const delay = Number(t.dataset.delay ?? 0);
            window.setTimeout(() => t.classList.add("in"), delay);
            io.unobserve(t);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ── nav ────────────────────────────────────────────────────────────────── */

function Nav({ theme, onThemeChange, onNexusOpen }: { theme: ThemeId; onThemeChange: (nextTheme: ThemeId) => void; onNexusOpen: () => void }) {
  const [active, setActive] = useState("top");

  useEffect(() => {
    const ids = ["top", ...nav.map((item) => item.href.slice(1))];
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: [0.05, 0.2, 0.45] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const items = [
    { label: "Home", href: "#top" },
    ...nav,
  ];

  return (
    <div className="nav-shell" data-swarm data-swarm-phase="nav">
      <div className="nav-layout">
        <PillNav
          logo={<LogoMark size={27} />}
          logoAlt={`${profile.name} — home`}
          logoHref="#top"
          items={items}
          activeHref={`#${active}`}
          theme="dark"
          layout="split"
          itemStyle="pill"
          hoverEffect="fill"
          indicator="dot"
          surface="glass"
          size="md"
          bounce={0.34}
          stretch={0.55}
          collapse="auto"
          intro
          ariaLabel="Main portfolio navigation"
          className="portfolio-pill-nav"
        />
        <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} />
        <button type="button" className="nav-run-agents-button" onClick={() => triggerCursorSwarm()} aria-label="Run the cursor agents"><span className="nav-run-agents-icon" aria-hidden="true">↗</span><span>RUN AGENTS</span></button>
        <button type="button" className="nav-nexus-button" onClick={onNexusOpen} aria-label="Open Nexus reality glitch experience"><span className="nav-nexus-mark" aria-hidden="true">✳</span><span>NEXUS</span><span className="nav-nexus-arrow" aria-hidden="true">↗</span></button>
      </div>
    </div>
  );
}

/* ── marquee ────────────────────────────────────────────────────────────── */

function MarqueeBand() {
  const items = (
    <span>
      {marquee.map((m) => (
        <span key={m} className="mq-item">
          <i aria-hidden="true" />
          {m}
        </span>
      ))}
    </span>
  );
  return (
    <div className="band-wrap" aria-hidden="true">
      <div className="band">
        <div className="track">
          {items}
          {items}
        </div>
      </div>
      <div className="band alt">
        <div className="track">
          {items}
          {items}
        </div>
      </div>
    </div>
  );
}

/* ── hero ───────────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <header id="top" className="hero">
      <div className="hero-inner">
        <AnimatedContent className="hero-kicker-reveal" trigger="mount" distance={24} duration={0.58} ease="power3.out" blur={2}>
          <div className="hero-kicker mono">
            <span className="dot" aria-hidden="true" />
            {hero.kicker}
          </div>
        </AnimatedContent>

        <h1 className="hero-type K">
          <AnimatedContent className="hero-line-reveal" trigger="mount" distance={64} duration={0.78} ease="power3.out" blur={2}>
            <span className="hero-line hw-1 fill">
              <span className="w">{hero.line1}</span>
            </span>
          </AnimatedContent>
          <AnimatedContent className="hero-line-reveal" trigger="mount" distance={64} duration={0.82} delay={0.1} ease="power3.out" blur={2}>
            <span className="hero-line hw-2 out-orange">
              <span className="w">{hero.line2}</span>
            </span>
          </AnimatedContent>
        </h1>

        <div className="hero-stage">
          <AnimatedContent className="hero-stage-reveal" trigger="mount" distance={30} duration={0.9} delay={0.18} ease="power3.out" blur={5}>
            <div className="hero-glow" aria-hidden="true" />
            <div className="hero-orbit-label mono" aria-hidden="true">
              <span>N-ORBIT</span>
              <span>V.09</span>
            </div>
            <Suspense fallback={<div className="hero-3d" />}>
              <HeroScene />
            </Suspense>
          </AnimatedContent>
        </div>

        <div className="hero-lower">
          <AnimatedContent className="hero-intro-reveal" trigger="mount" distance={28} duration={0.7} delay={0.22} ease="power3.out">
            <div className="hero-intro-stack">
              <p className="hero-tagline">{profile.tagline}</p>
              <div className="hero-curiosity mono" aria-label="A few things I explore">
                <span>READ</span><i /> <span>BUILD</span><i /> <span>QUESTION</span><i /> <span>REPEAT</span>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent className="hero-ctas-reveal" trigger="mount" distance={24} duration={0.66} delay={0.3} ease="power3.out" stagger={0.08}>
            <div className="hero-ctas">
              {hero.ctas.map((c, i) => (
                <a key={c.href} className={`btn ${i === 0 ? "solid" : "ghost"}`} href={c.href}>
                  {c.label}
                  <span className="btn-arrow" aria-hidden="true">→</span>
                </a>
              ))}
              <button type="button" className="btn ghost swarm-control" onClick={() => replayCursorSwarm()}>Replay agents ↻</button>
              <button type="button" className="btn ghost swarm-control" onClick={() => stopCursorSwarm()}>Dismiss agents</button>
            </div>
          </AnimatedContent>
        </div>
      </div>

      <div className="hero-foot">
        <div className="hero-foot-left mono">
          <span className="hero-foot-dot" aria-hidden="true" />
          {profile.grade} · {profile.location}
        </div>
        <div className="hero-foot-right mono">
          <span>SCROLL</span>
          <span className="scroll-line" aria-hidden="true" />
        </div>
      </div>

      <MarqueeBand />
    </header>
  );
}

/* ── signal / strands feature ───────────────────────────────────────────── */
function StrandsFeature() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="strands-feature" id="signal" ref={ref}>
      <div className="strands-feature-inner">
        <div className="strands-feature-copy reveal">
          <span className="section-index mono">SIGNAL LAB / 001</span>
          <h2>LIGHT IN<br /><span>MOTION.</span></h2>
          <p>A little interactive experiment in movement, color and light. Move your pointer over the orb to bend the strands. Click it to send a pulse through the glass.</p>
          <span className="strands-feature-hint mono"><i /> HOVER TO INTERACT · CLICK TO PULSE</span>
        </div>
        <div className="strands-feature-visual reveal" data-delay="100">
          <Strands energy={0.58} speed={0.82} glass interactive clickPulse colors={["#D97757", "#C1603C", "#FFB46B", "#F4F0E8", "#79D8E8", "#527BFF", "#243D91"]} />
          <span className="strands-feature-coordinate mono">N-ORBIT / SIGNAL STUDY</span>
        </div>
      </div>
    </section>
  );
}

/* ── about ──────────────────────────────────────────────────────────────── */

function About() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="block about" id="about" ref={ref}>
      <div className="block-head reveal">
        <div>
          <span className="section-index mono">02 / ABOUT</span>
          <h2 className="block-title about-title">{about.heading}</h2>
        </div>
      </div>

      <div className="about-grid">
        <figure className="about-portrait reveal">
          <div className="portrait-frame about-identity-card">
            <span className="identity-orbit" aria-hidden="true" />
            <span className="identity-index mono">FIELD NOTES / 001</span>
            <span className="identity-mark">N.</span>
            <span className="identity-caption mono">NO SINGLE LANE.<br />JUST KEEP EXPLORING.</span>
            <span className="portrait-grid" aria-hidden="true" />
          </div>
          <figcaption className="mono portrait-cap">
            <span>{profile.name.toUpperCase()}</span>
            <span>{profile.gradeMark} / {profile.grade.toUpperCase()}</span>
          </figcaption>
        </figure>

        <div className="about-body">
          <div className="about-copy reveal" data-delay="80">
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
          </div>

          <ul className="about-labels reveal" data-delay="140">
            {about.labels.map((l) => (
              <li key={l} className="mono">
                {l}
              </li>
            ))}
          </ul>

          <div className="timeline">
            {timeline.map((t, i) => (
              <div className="tl-item reveal" data-delay={i * 80} key={t.year + t.title}>
                <div className="tl-year mono">{t.year}</div>
                <div className="tl-title">{t.title}</div>
                <p className="tl-detail">{t.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── work ───────────────────────────────────────────────────────────────── */

function ProjectCard({
  p,
  onOpen,
  featured,
}: {
  p: Project;
  onOpen: () => void;
  featured?: boolean;
}) {
  const Art = PROJECT_ART[p.art];
  return (
    <article
      className={`project-card${featured ? " is-featured" : ""}`}
      style={{ ["--accent" as string]: p.accent, ["--accent-soft" as string]: p.accentSoft }}
    >
      <button type="button" className="project-hit" onClick={onOpen} aria-label={`Open ${p.title} case study`}>
        <div className="project-art">
          <Art accent={p.accent} className="project-svg" />
          <span className="project-art-grid" aria-hidden="true" />
        </div>

        <div className="project-meta">
          <div className="project-top">
            <span className="project-num mono">{p.index}</span>
            <span className="project-year mono">{p.year}</span>
          </div>
          <h3 className="project-name">{p.title}</h3>
          <p className="project-sub">{p.subtitle}</p>
          <p className="project-blurb">{p.blurb}</p>
          <div className="project-tags">
            {p.stack.map((s) => (
              <span className="chip" key={s}>
                {s}
              </span>
            ))}
          </div>
          <span className="project-open mono">
            View case study <span aria-hidden="true">↗</span>
          </span>
        </div>
      </button>
    </article>
  );
}

function ProjectDetail({ p, onClose }: { p: Project; onClose: () => void }) {
  const Art = PROJECT_ART[p.art];
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="detail-scrim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="detail-panel"
        style={{ ["--accent" as string]: p.accent, ["--accent-soft" as string]: p.accentSoft }}
      >
        <div className="detail-head">
          <span className="mono detail-num">
            PROJECT {p.index} / {p.year}
          </span>
          <button ref={closeRef} type="button" className="detail-close" onClick={onClose} aria-label="Close case study">
            ✕
          </button>
        </div>

        <div className="detail-art">
          <Art accent={p.accent} className="project-svg" />
        </div>

        <h2 id="detail-title" className="detail-title">
          {p.title}
        </h2>
        <p className="detail-sub">{p.subtitle}</p>

        <div className="detail-body">
          {p.detail.map((d) => (
            <p key={d.slice(0, 20)}>{d}</p>
          ))}
        </div>

        <div className="detail-cols">
          <div>
            <h3 className="mono detail-label">Built with</h3>
            <div className="project-tags">
              {p.stack.map((s) => (
                <span className="chip" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mono detail-label">Status</h3>
            <ul className="status-list">
              {p.status.map((s) => (
                <li key={s.label} className={`status status--${s.state}`}>
                  <span className="status-dot" aria-hidden="true" />
                  {s.label}
                  <span className="status-tag mono">{s.state === "working" ? "WORKING" : "EXPERIMENTAL"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Work() {
  const ref = useReveal<HTMLElement>();
  const [open, setOpen] = useState<Project | null>(null);

  return (
    <section className="block work" id="work" ref={ref}>
      <div className="block-head reveal">
        <div>
          <span className="section-index mono">03 / SELECTED WORK</span>
          <h2 className="block-title">
            SELECTED <span className="orange">WORK</span>
          </h2>
        </div>
        <span className="mono block-note">
          {String(projects.length).padStart(2, "0")} projects · all built by me
        </span>
      </div>

      <div className="project-grid">
        {projects.map((p, i) => (
          <div
            key={p.slug}
            className={`project-slot slot-${i + 1} reveal`}
            data-delay={i * 70}
            data-swarm
            data-swarm-phase="projects"
          >
            <ProjectCard p={p} featured={p.featured} onOpen={() => setOpen(p)} />
          </div>
        ))}
      </div>

      {open ? <ProjectDetail p={open} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}

/* ── interests ──────────────────────────────────────────────────────────── */

function Interests() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="block interests" id="interests" ref={ref}>
      <div className="block-head reveal">
        <div>
          <span className="section-index mono">04 / INTERESTS</span>
          <h2 className="block-title interests-title">
            THINGS THAT KEEP
            <br />
            MY <span className="lime">BRAIN</span> RUNNING.
          </h2>
        </div>
      </div>

      <div className="interest-grid">
        {interests.map((it, i) => {
          const Art = INTEREST_ART[it.art];
          return (
            <article
              key={it.key}
              className={`interest interest--${it.key} reveal`}
              data-delay={i * 60}
              data-swarm
              data-swarm-phase="interests"
              style={{ ["--accent" as string]: it.accent }}
            >
              <div className="interest-art">
                <Art accent={it.accent} className="interest-svg" />
              </div>
              <div className="interest-body">
                <span className="mono interest-idx">0{i + 1}</span>
                <h3 className="interest-title">{it.title}</h3>
                <p className="mono interest-line">{it.line}</p>
                <p className="interest-text">{it.body}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ── MUN ────────────────────────────────────────────────────────────────── */

function Mun() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="mun" id="mun" ref={ref}>
      <div className="mun-bg" aria-hidden="true">
        <svg viewBox="0 0 600 600" className="mun-globe">
          <circle cx="300" cy="300" r="240" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.35" />
          <ellipse cx="300" cy="300" rx="96" ry="240" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.25" />
          <ellipse cx="300" cy="300" rx="190" ry="240" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.18" />
          <path d="M60 300h480M110 190h380M110 410h380" stroke="currentColor" strokeWidth="1" opacity="0.2" />
          <circle cx="300" cy="60" r="5" fill="currentColor" opacity="0.7" />
          <circle cx="540" cy="300" r="5" fill="currentColor" opacity="0.5" />
          <circle cx="60" cy="300" r="5" fill="currentColor" opacity="0.5" />
        </svg>
      </div>

      <div className="mun-inner">
        <div className="block-head reveal">
          <div>
            <span className="section-index mono">05 / MUN &amp; PUBLIC SPEAKING</span>
            <h2 className="mun-title">{mun.heading}</h2>
          </div>
        </div>

        <p className="mun-intro reveal" data-delay="60">
          {mun.intro}
        </p>

        <div className="mun-panels">
          {mun.achievements.map((a, i) => (
            <div
              key={a.level}
              className="mun-panel reveal"
              data-delay={i * 90}
              style={{ ["--accent" as string]: a.accent }}
            >
              <div className="mun-panel-top">
                <span className="mono mun-level">{a.level}</span>
                <span className="mun-mic" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="9" y="2" width="6" height="11" rx="3" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" strokeLinecap="round" />
                  </svg>
                </span>
              </div>
              <div className="mun-award">{a.award}</div>
              <p className="mun-note">{a.note}</p>
              <div className="mun-wave" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <span key={n} style={{ animationDelay: `${n * 110}ms` }} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <ul className="mun-skills reveal" data-delay="180">
          {mun.skills.map((s) => (
            <li key={s} className="mono">
              {s}
            </li>
          ))}
        </ul>

        <div className="mun-highlights">
          <div className="mun-highlights-head reveal">
            <span className="mono">BEYOND THE DEBATE FLOOR</span>
            <p>Other rooms, other challenges, same curiosity.</p>
          </div>
          <div className="mun-highlight-grid">
            {mun.otherHighlights.map((item, index) => (
              <article className="mun-highlight reveal" key={item.title} data-delay={index * 65} style={{ ["--accent" as string]: item.accent }}>
                <span className="mono">{item.label}</span>
                <h3>{item.title}</h3>
                <p>{item.note}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── builder's log ─────────────────────────────────────────────────────── */

const buildNotes = [
  { step: "01", title: "Pick a question", detail: "Start with a curiosity, a small problem, or an idea that refuses to leave my head.", tag: "THE SPARK" },
  { step: "02", title: "Make a first version", detail: "Turn the idea into something real — a page, a prototype, a circuit, or a rough experiment.", tag: "THE BUILD" },
  { step: "03", title: "Find what breaks", detail: "Test it, notice what feels wrong, debug the messy bits, and keep changing things until it makes sense.", tag: "THE DEBUG" },
  { step: "04", title: "Learn and try again", detail: "Keep what worked, write down what I learned, and use it as a starting point for the next experiment.", tag: "THE NEXT ITERATION" },
];

function BuildersLog() {
  const ref = useReveal<HTMLElement>();
  const [selected, setSelected] = useState(0);
  const active = buildNotes[selected];
  return (
    <section className="builders-log" id="builders-log" ref={ref}>
      <div className="builders-inner">
        <div className="block-head reveal">
          <div>
            <span className="section-index mono">06 / HOW I BUILD</span>
            <h2 className="block-title">THE <span className="orange">BUILDER'S</span><br />LOG.</h2>
          </div>
          <span className="mono block-note">A WORK IN PROGRESS, ALWAYS</span>
        </div>
        <div className="builder-console reveal">
          <div className="builder-console-top mono"><span><i /> LIVE FIELD NOTES</span><span>ITERATION 0{selected + 1} / 04</span></div>
          <div className="builder-layout">
            <div className="builder-steps" role="tablist" aria-label="How I approach a project">
              {buildNotes.map((note, index) => (
                <button type="button" role="tab" aria-selected={selected === index} className={selected === index ? "is-active" : ""} key={note.step} onClick={() => setSelected(index)}>
                  <span className="mono">{note.step}</span><strong>{note.title}</strong><span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
            <div className="builder-detail" role="tabpanel">
              <span className="mono">{active.tag}</span>
              <h3>{active.title}</h3>
              <p>{active.detail}</p>
              <div className="builder-progress" aria-label={`Step ${selected + 1} of 4`}>
                {buildNotes.map((note, index) => <span key={note.step} className={index <= selected ? "is-done" : ""} />)}
              </div>
            </div>
          </div>
        </div>
        <div className="claude-skill-card reveal">
          <div><span className="mono">CURRENT EXPERIMENT / OPEN IDEA</span><h3>A CLAUDE SKILL THAT ACTUALLY HELPS BUILDERS.</h3><p>One possible direction: a repo-aware setup and debugging skill that reads a project's docs and scripts, explains how to run it, spots likely setup or build blockers, and proposes small fixes before touching files. I'm still exploring the idea — this is a direction, not a finished tool.</p></div>
          <span className="claude-skill-mark mono">IDEA<br />→ RESEARCH<br />→ BUILD</span>
        </div>
      </div>
    </section>
  );
}

/* ── wishlist ───────────────────────────────────────────────────────────── */

function Wishlist() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="wishlist" ref={ref}>
      <div className="wishlist-inner reveal">
        <div className="wishlist-head">
          <span className="mono wishlist-label">{wishlist.label}</span>
          <h2 className="wishlist-title">{wishlist.heading}</h2>
        </div>
        <div className="wishlist-term">
          <div className="term-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <em className="mono">dream-setup.sh</em>
          </div>
          <ul className="term-body mono">
            {wishlist.items.map((it, i) => (
              <li key={it}>
                <span className="term-prompt" aria-hidden="true">
                  {i === 0 ? "$" : ">"}
                </span>
                {it}
                {i === wishlist.items.length - 1 ? <span className="term-caret" aria-hidden="true" /> : null}
              </li>
            ))}
          </ul>
          <p className="term-note mono">{wishlist.note}</p>
        </div>
      </div>
    </section>
  );
}

/* ── contact ────────────────────────────────────────────────────────────── */

function Contact() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="contact" id="contact" ref={ref}>
      <div className="contact-type K">
        <span className="contact-line hw-1 fill reveal">
          <span className="w">{contact.heading1}</span>
        </span>
        <span className="contact-line hw-4 orange reveal" data-delay="90">
          <span className="w">{contact.heading2}</span>
        </span>
      </div>

      <div className="contact-row reveal" data-delay="160">
        <div className="contact-left">
          <p className="contact-note">{contact.note}</p>
          {profile.email ? (
            <a className="btn solid contact-mail" href={`mailto:${profile.email}`}>
              {profile.email}
              <span className="btn-arrow" aria-hidden="true">
                →
              </span>
            </a>
          ) : null}
        </div>
        <div className="contact-links">
          {profile.links.map((l) => (
            <a
              className="btn ghost"
              key={l.label}
              href={l.href}
              {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── agent studio ───────────────────────────────────────────────────────── */

type SwarmBuildInfo = {
  stage: "survey" | "layout" | "assemble" | "polish" | "qa" | "complete" | "paused";
  section: string;
  completed: number;
  total: number;
  progress: number;
};

const BUILD_STEPS = [
  { key: "survey", label: "Survey", detail: "Map the page" },
  { key: "layout", label: "Layout", detail: "Align the section" },
  { key: "assemble", label: "Assemble", detail: "Build the block" },
  { key: "polish", label: "Polish", detail: "Finish the details" },
  { key: "qa", label: "Quality", detail: "Check the whole page" },
] as const;

function AgentStudio() {
  const [status, setStatus] = useState<"ready" | "building" | "complete" | "paused">("ready");
  const [buildInfo, setBuildInfo] = useState<SwarmBuildInfo>({
    stage: "survey",
    section: "Waiting for launch",
    completed: 0,
    total: 0,
    progress: 0,
  });

  useEffect(() => {
    const onBuildUpdate = (event: Event) => {
      const detail = (event as CustomEvent<SwarmBuildInfo>).detail;
      if (!detail) return;
      setBuildInfo(detail);
      if (detail.stage === "complete") setStatus("complete");
      else if (detail.stage === "paused") setStatus("paused");
      else setStatus("building");
    };
    window.addEventListener("portfolio:swarm-update", onBuildUpdate);
    return () => window.removeEventListener("portfolio:swarm-update", onBuildUpdate);
  }, []);

  const runAgents = () => {
    setStatus("building");
    setBuildInfo({ stage: "survey", section: "Mapping the page structure", completed: 0, total: 0, progress: 0 });
    replayCursorSwarm();
  };

  const stopAgents = () => {
    stopCursorSwarm();
    setStatus("paused");
  };

  const statusLabel = status === "building"
    ? "CREW BUILDING THE PAGE"
    : status === "complete"
      ? "CREW READY · FOLLOWING YOUR CURSOR"
      : status === "paused"
        ? "BUILD PAUSED"
        : "STANDING BY";

  const activeStep = BUILD_STEPS.findIndex((step) => step.key === buildInfo.stage);
  const overallProgress = buildInfo.progress;

  return (
    <LiquidGlassPanel
      as="section"
      id="agents"
      className="agent-studio-panel"
      contentClassName="agent-studio-inner"
      borderRadius={28}
      tintOpacity={0.2}
      blurRadius={9}
      edgeIntensity={0.022}
      rimIntensity={0.09}
      baseIntensity={0.018}
      cornerBoost={0.035}
    >
      <div className="agent-studio-top">
        <div>
          <span className="section-index mono">06 / AGENT STUDIO</span>
          <h2 className="agent-studio-title">A SMALL TEAM.<br /><span>ONE BIG BUILD.</span></h2>
          <p className="agent-studio-copy">The crew snapshots the real page — its actual text, typography, colors, cards and media — then rebuilds it with measured boxes, live typing and layout lines. It targets a ~20-second speedrun, automatically scrolling with the active row. After the quality pass, all eight agents stay nearby and follow your pointer.</p>
        </div>
        <div className="agent-console">
          <div className="agent-console-top mono"><span className={`agent-live-dot ${status === "building" ? "is-live" : ""}`} /> LIVE CONTROL / 08 UNITS · 16×</div>
          <div className="agent-console-status mono">{statusLabel}</div>
          <div className="agent-console-actions">
            <button type="button" className="btn solid" onClick={runAgents}>Build the portfolio <span aria-hidden="true">↗</span></button>
            <button type="button" className="btn ghost" onClick={stopAgents}>{status === "building" ? "Pause build" : "Dismiss agents"}</button>
          </div>
          <span className="agent-console-hint mono">THE CREW STAYS WITH YOU AFTER QA · DISMISS TO CLEAR</span>
        </div>
      </div>

      <section className="build-timeline" aria-label="Live portfolio build timeline" aria-live="polite">
        <div className="build-timeline-heading">
          <div>
            <span className="mono">LIVE BUILD TRACKER</span>
            <h3>From blank canvas to finished page.</h3>
          </div>
          <strong className="build-total mono">{overallProgress}%</strong>
        </div>
        <div className="build-progress-track">
          <span style={{ width: `${overallProgress}%` }} />
        </div>
        <div className="build-timeline-meta mono">
          <span>{buildInfo.section}</span>
          <span>{buildInfo.completed}/{buildInfo.total || "—"} layers rebuilt</span>
        </div>
        <div className="build-timeline-steps">
          {BUILD_STEPS.map((step, index) => {
            const done = status === "complete" || (activeStep >= 0 && index < activeStep);
            const active = status === "building" && index === activeStep;
            return (
              <div className={`build-step${done ? " is-done" : ""}${active ? " is-active" : ""}`} key={step.key}>
                <span className="build-step-node">{done ? "✓" : `0${index + 1}`}</span>
                <strong>{step.label}</strong>
                <small>{step.detail}</small>
              </div>
            );
          })}
        </div>
      </section>

      <div className="agent-roster" aria-label="The eight cursor agents">
        {AGENTS.map((agent, index) => (
          <article className="agent-card" key={agent.name} style={{ ["--agent-color" as string]: agent.color }}>
            <div className="agent-card-top"><span className="agent-card-index mono">0{index + 1}</span><span className="agent-card-signal" /></div>
            <div className="agent-card-glyph" aria-hidden="true"><span /><i /></div>
            <h3>{agent.name}</h3>
            <p className="mono">{["LEAD COORDINATION","LAYOUT & FLOW","INTERFACE DETAILS","PIXEL PRECISION","MOTION SYSTEMS","COMPONENT BUILD","SYSTEMS CHECK","QUALITY PASS"][index]}</p>
          </article>
        ))}
      </div>
      <div className="agent-studio-foot mono"><span>REAL BOXES · LIVE TYPING · MEDIA LAYERS · QUALITY PASS</span><span>COMPANION MODE · 08 AGENTS</span></div>
    </LiquidGlassPanel>
  );
}


/* ── NEXUS / reality glitch playground ─────────────────────────────────── */
function NexusExperience({open,onClose}:{open:boolean;onClose:()=>void}){
 const closeRef=useRef<HTMLButtonElement>(null);
 const [overdrive,setOverdrive]=useState(false);
 useEffect(()=>{if(!open)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";closeRef.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose();};document.addEventListener("keydown",key);return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",key);};},[open,onClose]);
 useEffect(()=>{if(!open)setOverdrive(false);},[open]);
 if(!open)return null;
 return <div className={`nexus-overlay${overdrive?" is-overdrive":""}`} role="dialog" aria-modal="true" aria-labelledby="nexus-title">
  <RippleGrid className="nexus-ripple nexus-ripple-main" color="rgba(244,240,232,.32)" cellSize={42} rippleStrength={1.65} rippleSpeed={245} autoRipple="random" rippleInterval={1.65}/>
  <RippleGrid className="nexus-ripple nexus-ripple-dots" color="rgba(215,255,46,.38)" cellSize={27} rippleStrength={1.15} rippleSpeed={185} autoRipple="center" rippleInterval={2.8} variant="dots"/>
  <div className="nexus-grid-plane" aria-hidden="true"/><div className="nexus-scanline" aria-hidden="true"/><div className="nexus-vignette" aria-hidden="true"/>
  <div className="nexus-shell">
   <div className="nexus-topline mono"><span><i/> N-ORBIT / EXPERIMENT 002</span><span className="nexus-top-status">FIELD STATUS: UNSTABLE <b>● LIVE</b></span><button ref={closeRef} type="button" className="nexus-close" onClick={onClose} aria-label="Close Nexus experience">ESC <b>×</b></button></div>
   <div className="nexus-layout">
    <aside className="nexus-rail nexus-rail-left mono"><span>COORDINATES / 00:42</span><b> X <i>+042.8</i></b><b> Y <i>−019.3</i></b><b> Z <i>∞</i></b><span className="nexus-rail-note">YOU ARE<br/>NOT AT<br/>THE CENTER.</span></aside>
    <main className="nexus-center">
     <span className="nexus-kicker mono"><i/> AN INTERACTIVE ANOMALY <i/></span>
     <h1 id="nexus-title" className="nexus-title">THE GRID<br/><span>IS LYING.</span></h1>
     <div className="nexus-subtitle mono">MOVE YOUR CURSOR. QUESTION THE GEOMETRY.</div>
     <div className="nexus-particle-frame"><span className="nexus-frame-corner tl"/><span className="nexus-frame-corner tr"/><span className="nexus-frame-corner bl"/><span className="nexus-frame-corner br"/><ParticleText text="MOVE SOMETHING." color="#F4F0E8" highlightColor="#D7FF2E" fontSize="clamp(2.3rem, 7.8vw, 7rem)" particleSize={2.6} density={4} scatter={230} gatherDuration={1850} pointerRepel={58} repelRadius={175} clickBurst/></div>
     <p className="nexus-instruction mono"><span>01 / MOVE</span> BEND SPACE <i/> <span>02 / CLICK</span> BREAK THE WAVE <i/> <span>03 / AGAIN</span> MAKE IT WORSE</p>
     <div className="nexus-actions"><button type="button" className="nexus-action-primary" onClick={()=>setOverdrive(v=>!v)}>{overdrive?"STABILISE REALITY":"ENGAGE OVERDRIVE"} <span>{overdrive?"↺":"↯"}</span></button><button type="button" className="nexus-action-quiet" onClick={()=>{window.location.hash="work";onClose();}}>ESCAPE TO THE WORK <span>↗</span></button></div>
    </main>
    <aside className="nexus-rail nexus-rail-right mono"><span>LIVE READOUT</span><b>WARP <i> {overdrive?"MAX":"087%"}</i></b><b>NOISE <i>{overdrive?"99.9":"42.0"}</i></b><b>ORDER <i>{overdrive?"0.01":"UNDEFINED"}</i></b><div className="nexus-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span className="nexus-rail-note">CLICK ANYWHERE.<br/>THERE ARE NO<br/>STRAIGHT LINES.</span></aside>
   </div>
   <div className="nexus-bottomline mono"><span>POINTER FIELD / ACTIVE</span><span>NOT A MOCKUP. NOT A VIDEO. YOUR INPUT IS THE DISTORTION.</span><span>EXPERIMENT 002 — {overdrive?"OVERDRIVE":"NORMAL"}</span></div>
  </div>
 </div>;
}

/* ── footer ─────────────────────────────────────────────────────────────── */

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <LogoMark size={34} />
        <div>
          <div className="footer-name">{profile.wordmark}</div>
          <div className="mono footer-meta">
            {profile.descriptor} · {profile.grade}
          </div>
        </div>
      </div>

      <div className="footer-orbit" aria-hidden="true">
        <svg viewBox="0 0 80 80" width="80" height="80" fill="none">
          <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="1" opacity="0.3" />
          <ellipse cx="40" cy="40" rx="36" ry="14" stroke="currentColor" strokeWidth="1" opacity="0.5" transform="rotate(-20 40 40)" />
          <circle cx="40" cy="40" r="4" fill="#D97757" />
          <circle cx="70" cy="30" r="3" fill="#D7FF2E" />
        </svg>
      </div>

      <div className="footer-right mono">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}

/* ── page ───────────────────────────────────────────────────────────────── */

export default function Home() {
  const [introDone, setIntroDone] = useState(false);
  const [nexusOpen, setNexusOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeId>(() => {
    if (typeof window === "undefined") return "liquid-glass";
    try {
      const saved = window.localStorage.getItem("niranjan-portfolio-theme");
      return THEME_OPTIONS.some((option) => option.id === saved) ? saved as ThemeId : "liquid-glass";
    } catch {
      return "liquid-glass";
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("niranjan-portfolio-theme", theme);
    } catch {
      // The appearance still works for this session when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    installSwarmControls();
    const t = window.setTimeout(() => setIntroDone(true), 3000);
    return () => window.clearTimeout(t);
  }, []);

  const onKey = useCallback((e: KeyboardEvent) => {
    // Shift+A triggers the build, for keyboard users.
    if (e.shiftKey && (e.key === "A" || e.key === "a")) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      triggerCursorSwarm();
    }
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  return (
    <div className={`page${introDone ? " intro-done" : ""}`} data-theme={theme}>
      <a className="skip-link" href="#work">
        Skip to work
      </a>

      <Nav theme={theme} onThemeChange={setTheme} onNexusOpen={() => setNexusOpen(true)} />
      <NexusExperience open={nexusOpen} onClose={() => setNexusOpen(false)} />
      <div data-swarm data-swarm-phase="hero">
        <Hero />
      </div>
      <div data-swarm data-swarm-phase="scroll-expansion">
        <ScrollExpand title="CURIOUS BY DEFAULT." scrollHint="SCROLL TO EXPAND" startWidth={78} startHeight={70} scrollDistance={0.9} holdDistance={0.22}>
          <div className="scroll-expand-content">
            <span className="mono">01 / THE APPROACH</span>
            <h2>Ideas don't<br /><span>sit still.</span></h2>
            <p>I like turning questions into experiments — then making the next version better. This is a small window into how I think, explore and build.</p>
            <a href="#work">EXPLORE WHAT I'M BUILDING <span aria-hidden="true">↗</span></a>
          </div>
        </ScrollExpand>
      </div>

      <main>
        <div data-swarm data-swarm-phase="about">
          <About />
        </div>
        <div data-swarm data-swarm-phase="work">
          <Work />
        </div>
        <div data-swarm data-swarm-phase="interests">
          <Interests />
        </div>
        <div data-swarm data-swarm-phase="signal">
          <StrandsFeature />
        </div>
        <div data-swarm data-swarm-phase="mun">
          <Mun />
        </div>
        <div data-swarm data-swarm-phase="wishlist">
          <Wishlist />
        </div>
        <div data-swarm data-swarm-phase="wishlist">
          <AgentStudio />
        </div>
        <div data-swarm data-swarm-phase="wishlist">
          <BuildersLog />
        </div>
        <div data-swarm data-swarm-phase="contact">
          <Contact />
        </div>
      </main>

      <div data-swarm data-swarm-phase="footer">
        <Footer />
      </div>
    </div>
  );
}