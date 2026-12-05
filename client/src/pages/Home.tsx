import { useEffect, useRef, useState, lazy, Suspense, useCallback } from "react";
import { LogoMark, Wordmark } from "@/components/branding/Logo";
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

function Nav({ theme, onThemeChange }: { theme: ThemeId; onThemeChange: (nextTheme: ThemeId) => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const activeItem = nav.find((n) => n.href.slice(1) === active);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(1));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className={`nav-shell${scrolled ? " is-scrolled" : ""}`} data-swarm data-swarm-phase="nav">
      <LiquidGlassPanel
        as="nav"
        className="nav"
        contentClassName="nav-inner"
        borderRadius={18}
        tintOpacity={0.16}
        blurRadius={7}
        edgeIntensity={0.014}
        rimIntensity={0.06}
      >
        <a className="nav-brand" href="#top" aria-label={`${profile.name} — home`}>
          <LogoMark size={26} />
          <Wordmark showDescriptor={false} />
        </a>

        <ul className="nav-links mono">
          {nav.map((n) => (
            <li key={n.href}>
              <a
                href={n.href}
                className={active === n.href.slice(1) ? "is-active" : ""}
                aria-current={active === n.href.slice(1) ? "true" : undefined}
              >
                {n.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="nav-current-section mono"
          aria-expanded={sectionsOpen}
          aria-label={`Choose a section. Current section: ${activeItem?.label ?? "Top"}`}
          onClick={() => setSectionsOpen((value) => !value)}
        >
          <span className="nav-current-dot" aria-hidden="true" />
          <span>{activeItem?.label ?? "Explore"}</span>
          <span className={`nav-current-chevron${sectionsOpen ? " is-open" : ""}`} aria-hidden="true">⌄</span>
        </button>
        <div className="nav-actions">
          <ThemeSwitcher theme={theme} onThemeChange={onThemeChange} />
          <button
            type="button"
            className="btn btn-agents"
            onClick={() => replayCursorSwarm()}
            title="Watch the agents build this page"
          >
            <span className="btn-agents-dot" aria-hidden="true" />
            <span className="btn-agents-label">Let the agents build</span>
          </button>
          <button
            type="button"
            className="nav-burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </LiquidGlassPanel>

      {sectionsOpen ? (
        <div className="section-picker" role="menu" aria-label="Portfolio sections">
          {nav.map((n, i) => (
            <a
              key={n.href}
              href={n.href}
              role="menuitem"
              className={active === n.href.slice(1) ? "is-active" : ""}
              onClick={() => setSectionsOpen(false)}
            >
              <span className="mono">0{i + 1}</span>
              {n.label}
              {active === n.href.slice(1) ? <span aria-hidden="true">●</span> : null}
            </a>
          ))}
        </div>
      ) : null}

      {open ? (
        <div className="nav-drawer">
          {nav.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
        </div>
      ) : null}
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
        <div className="hero-kicker mono intro intro-fade">
          <span className="dot" aria-hidden="true" />
          {hero.kicker}
        </div>

        <h1 className="hero-type K">
          <span className="hero-line hw-1 fill intro">
            <span className="w">{hero.line1}</span>
          </span>
          <span className="hero-line hw-2 out-orange intro intro-2">
            <span className="w">{hero.line2}</span>
          </span>
        </h1>

        <div className="hero-stage intro-fade">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-orbit-label mono" aria-hidden="true">
            <span>N-ORBIT</span>
            <span>V.09</span>
          </div>
          <Suspense fallback={<div className="hero-3d" />}>
            <HeroScene />
          </Suspense>
        </div>

        <div className="hero-lower">
          <div className="hero-intro-stack">
            <p className="hero-tagline intro intro-3">{profile.tagline}</p>
            <div className="hero-curiosity mono intro intro-4" aria-label="A few things I explore">
              <span>READ</span><i /> <span>BUILD</span><i /> <span>QUESTION</span><i /> <span>REPEAT</span>
            </div>
          </div>

          <div className="hero-ctas intro intro-4">
            {hero.ctas.map((c, i) => (
              <a key={c.href} className={`btn ${i === 0 ? "solid" : "ghost"}`} href={c.href}>
                {c.label}
                <span className="btn-arrow" aria-hidden="true">
                  →
                </span>
              </a>
            ))}
            <button type="button" className="btn ghost swarm-control" onClick={() => replayCursorSwarm()}>Replay agents ↻</button>
            <button type="button" className="btn ghost swarm-control" onClick={() => stopCursorSwarm()}>Dismiss agents</button>
          </div>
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
          <p className="agent-studio-copy">The crew snapshots the real page, then rebuilds it in front of you: measured boxes, live typing, media layers and layout lines. It runs at 3.25×. After the quality pass, all eight agents stay nearby and follow your pointer.</p>
        </div>
        <div className="agent-console">
          <div className="agent-console-top mono"><span className={`agent-live-dot ${status === "building" ? "is-live" : ""}`} /> LIVE CONTROL / 08 UNITS · 3.25×</div>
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

      <Nav theme={theme} onThemeChange={setTheme} />
      <div data-swarm data-swarm-phase="hero">
        <Hero />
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