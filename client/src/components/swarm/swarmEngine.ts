/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  THE AGENTIC CURSOR SWARM
 *
 *  Eight named SVG pointer cursors assemble the portfolio in ~15 seconds: they
 *  travel the whole page, select real DOM elements, draw agent-coloured
 *  selection boxes with corner handles and a W×H badge, reveal the element, and
 *  move on. The page actually scrolls while they work.
 *
 *  When the build finishes the SAME pointers stay on screen — same shapes, same
 *  colours, same name pills — and switch to a persistent flock that follows the
 *  real mouse with delta-time spring physics, staggered lag and radial offsets.
 *  They are never morphed into dots.
 *
 *  Public controls: window.triggerCursorSwarm() / stopCursorSwarm() / replayCursorSwarm()
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type Agent = {
  name: string;
  color: string;
  /** spring stiffness */
  k: number;
  /** velocity damping per second */
  damp: number;
  /** orbit radius around the pointer in flock mode */
  radius: number;
  /** starting angle for the orbit */
  angle: number;
};

export const AGENTS: Agent[] = [
  { name: "Core", color: "#D97757", k: 5.2, damp: 0.86, radius: 0, angle: 0 },
  { name: "Layout", color: "#D7FF2E", k: 4.4, damp: 0.88, radius: 46, angle: 0.4 },
  { name: "Interface", color: "#527BFF", k: 3.8, damp: 0.9, radius: 62, angle: 1.5 },
  { name: "Pixel", color: "#79D8E8", k: 4.8, damp: 0.87, radius: 40, angle: 2.6 },
  { name: "Motion", color: "#F4F0E8", k: 3.4, damp: 0.91, radius: 74, angle: 3.6 },
  { name: "Builder", color: "#FF9E6B", k: 4.1, damp: 0.89, radius: 54, angle: 4.6 },
  { name: "Systems", color: "#B98CFF", k: 3.1, damp: 0.92, radius: 84, angle: 5.4 },
  { name: "QA", color: "#7CE38B", k: 4.6, damp: 0.88, radius: 34, angle: 6.1 },
];

/** The build timeline, in ms. Phases overlap — agents work simultaneously. */
const PHASES: { phase: string; start: number; end: number }[] = [
  { phase: "nav", start: 1000, end: 4000 },
  { phase: "hero", start: 1000, end: 4000 },
  { phase: "about", start: 4000, end: 7000 },
  { phase: "work", start: 4000, end: 7000 },
  { phase: "projects", start: 7000, end: 10000 },
  { phase: "interests", start: 10000, end: 12000 },
  { phase: "mun", start: 10000, end: 12000 },
  { phase: "wishlist", start: 12000, end: 14000 },
  { phase: "contact", start: 12000, end: 14000 },
  { phase: "footer", start: 14000, end: 15000 },
];

const TOTAL_MS = 15000;
const GATHER_MS = 1000;

type Target = {
  el: HTMLElement;
  phase: string;
  revealed: boolean;
  /** when this target's reveal should fire, ms from start */
  at: number;
  agent: number;
};

type Cursor = {
  agent: Agent;
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** current assignment */
  target: Target | null;
  /** ms remaining on the current assignment */
  hold: number;
  /** the selection box this cursor owns */
  box: HTMLDivElement | null;
  badge: HTMLDivElement | null;
};

const SVG_POINTER = (color: string) => `
<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
  <path d="M4 2.2 L4 20.4 L9.1 15.6 L12.4 22.4 L15.2 21.1 L11.9 14.4 L18.6 14.2 Z"
        fill="${color}" stroke="#0C0C0B" stroke-width="1.3" stroke-linejoin="round"/>
</svg>`;

export class CursorSwarm {
  private cursors: Cursor[] = [];
  private targets: Target[] = [];
  private raf = 0;
  private startTime = 0;
  private mode: "idle" | "building" | "flock" = "idle";
  private mouse = { x: 0, y: 0 };
  private lastMouse = { x: 0, y: 0 };
  private lastT = 0;
  private scrollTarget = 0;
  private root: HTMLDivElement | null = null;
  private onMove = (e: PointerEvent) => {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
  };
  private onResize = () => this.measure();
  private onVisibility = () => {
    if (document.hidden) this.pause();
    else if (this.mode !== "idle") this.resume();
  };
  private reduced = false;

  /* ── lifecycle ─────────────────────────────────────────────────────────── */

  start() {
    if (this.mode !== "idle") return;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Reduced motion: reveal everything, no swarm.
    if (this.reduced) {
      document.querySelectorAll<HTMLElement>("[data-swarm]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    document.documentElement.classList.add("swarm-mode");
    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.lastMouse = { ...this.mouse };

    this.root = document.createElement("div");
    this.root.className = "swarm-layer";
    this.root.setAttribute("aria-hidden", "true");
    document.body.appendChild(this.root);

    this.buildCursors();
    this.measure();

    window.addEventListener("pointermove", this.onMove, { passive: true });
    window.addEventListener("resize", this.onResize, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);

    this.mode = "building";
    this.startTime = performance.now();
    this.lastT = this.startTime;
    this.scrollTarget = 0;
    window.scrollTo(0, 0);
    this.loop(this.startTime);
  }

  stop() {
    if (this.mode === "idle") return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;

    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);

    for (const c of this.cursors) {
      c.box?.remove();
      c.badge?.remove();
      c.el.remove();
    }
    this.cursors = [];
    this.root?.remove();
    this.root = null;

    // Restore every element the swarm touched.
    document.querySelectorAll<HTMLElement>("[data-swarm]").forEach((el) => {
      el.style.removeProperty("opacity");
      el.style.removeProperty("transform");
      el.style.removeProperty("transition");
    });
    document.documentElement.classList.remove("swarm-mode");
    this.mode = "idle";
  }

  replay() {
    this.stop();
    // Let the DOM settle, then run again.
    window.setTimeout(() => this.start(), 60);
  }

  private pause() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private resume() {
    if (this.mode === "idle" || this.raf) return;
    this.lastT = performance.now();
    this.loop(this.lastT);
  }

  /* ── setup ─────────────────────────────────────────────────────────────── */

  private buildCursors() {
    const count = window.innerWidth < 700 ? 5 : AGENTS.length;
    for (let i = 0; i < count; i++) {
      const agent = AGENTS[i];
      const el = document.createElement("div");
      el.className = "swarm-cursor";
      el.style.setProperty("--agent", agent.color);
      el.innerHTML = `
        <span class="swarm-glow"></span>
        ${SVG_POINTER(agent.color)}
        <span class="swarm-pill">${agent.name}</span>`;

      // Fly in from off-screen edges.
      const fromLeft = i % 2 === 0;
      const x = fromLeft ? -80 : window.innerWidth + 80;
      const y = (window.innerHeight / (count + 1)) * (i + 1);
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      this.root!.appendChild(el);

      this.cursors.push({
        agent,
        el,
        x,
        y,
        vx: 0,
        vy: 0,
        target: null,
        hold: 0,
        box: null,
        badge: null,
      });
    }
  }

  /** Collect every [data-swarm] element and schedule its reveal. */
  private measure() {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-swarm]"));
    const byPhase = new Map<string, HTMLElement[]>();
    for (const el of els) {
      const phase = el.dataset.swarmPhase || "hero";
      if (!byPhase.has(phase)) byPhase.set(phase, []);
      byPhase.get(phase)!.push(el);
    }

    this.targets = [];
    for (const { phase, start, end } of PHASES) {
      const list = byPhase.get(phase);
      if (!list?.length) continue;
      const span = Math.max(1, end - start);
      list.forEach((el, i) => {
        this.targets.push({
          el,
          phase,
          revealed: false,
          at: start + (span * (i + 0.5)) / list.length,
          agent: i % this.cursors.length,
        });
      });
    }
    this.targets.sort((a, b) => a.at - b.at);
  }

  /* ── the loop ──────────────────────────────────────────────────────────── */

  private loop = (t: number) => {
    const dt = Math.min((t - this.lastT) / 1000, 0.05);
    this.lastT = t;

    if (this.mode === "building") {
      const elapsed = t - this.startTime;
      this.stepBuild(elapsed, dt);
      if (elapsed >= TOTAL_MS) this.enterFlock();
    } else if (this.mode === "flock") {
      this.stepFlock(dt);
    }

    this.raf = requestAnimationFrame(this.loop);
  };

  /* ── build phase ───────────────────────────────────────────────────────── */

  private stepBuild(elapsed: number, dt: number) {
    // Scroll so the phase being worked on is on screen.
    const active = this.targets.find((tg) => !tg.revealed && elapsed >= tg.at - 400);
    if (active) {
      const rect = active.el.getBoundingClientRect();
      const abs = rect.top + window.scrollY;
      this.scrollTarget = Math.max(0, abs - window.innerHeight * 0.34);
    }
    const cur = window.scrollY;
    if (Math.abs(this.scrollTarget - cur) > 1) {
      window.scrollTo(0, cur + (this.scrollTarget - cur) * Math.min(1, dt * 3.2));
    }

    // Gather: everyone converges on the centre first.
    if (elapsed < GATHER_MS) {
      const p = elapsed / GATHER_MS;
      const ease = 1 - Math.pow(1 - p, 3);
      for (const c of this.cursors) {
        const tx = window.innerWidth / 2 + Math.cos(c.agent.angle) * 90;
        const ty = window.innerHeight / 2 + Math.sin(c.agent.angle) * 60;
        c.x += (tx - c.x) * ease * 0.16;
        c.y += (ty - c.y) * ease * 0.16;
        this.place(c);
      }
      return;
    }

    // Assign targets whose time has come.
    for (const tg of this.targets) {
      if (tg.revealed || elapsed < tg.at) continue;
      const c = this.cursors[tg.agent % this.cursors.length];
      if (!c.target) {
        c.target = tg;
        c.hold = 900;
        this.openBox(c, tg);
      }
    }

    for (const c of this.cursors) {
      const tg = c.target;
      if (!tg) {
        // Idle drift toward the current scroll focus.
        const tx = window.innerWidth * (0.3 + 0.4 * Math.sin(c.agent.angle + elapsed / 1400));
        const ty = window.innerHeight * (0.35 + 0.3 * Math.cos(c.agent.angle + elapsed / 1700));
        this.spring(c, tx, ty, dt, 2.4, 0.9);
        this.place(c);
        continue;
      }

      const rect = tg.el.getBoundingClientRect();
      // Aim at a point on the element's edge, not its centre.
      const ax = rect.left + rect.width * (0.2 + 0.6 * ((c.agent.angle % 1) + 1) / 2);
      const ay = rect.top + rect.height * 0.5;
      this.spring(c, ax, ay, dt, 6.5, 0.82);
      this.place(c);
      this.updateBox(c, rect);

      c.hold -= dt * 1000;
      if (c.hold <= 0) {
        this.reveal(tg);
        this.closeBox(c);
        c.target = null;
      }
    }
  }

  private reveal(tg: Target) {
    if (tg.revealed) return;
    tg.revealed = true;
    const el = tg.el;
    el.style.transition = "opacity 620ms cubic-bezier(0.16,1,0.3,1), transform 620ms cubic-bezier(0.16,1,0.3,1)";
    el.style.opacity = "1";
    el.style.transform = "none";
  }

  /* ── selection boxes ───────────────────────────────────────────────────── */

  private openBox(c: Cursor, tg: Target) {
    const box = document.createElement("div");
    box.className = "swarm-box";
    box.style.setProperty("--agent", c.agent.color);
    box.innerHTML = `<i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>`;
    this.root!.appendChild(box);

    const badge = document.createElement("div");
    badge.className = "swarm-badge";
    badge.style.setProperty("--agent", c.agent.color);
    this.root!.appendChild(badge);

    c.box = box;
    c.badge = badge;
    void tg;
  }

  private updateBox(c: Cursor, rect: DOMRect) {
    if (!c.box || !c.badge) return;
    c.box.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    c.box.style.width = `${rect.width}px`;
    c.box.style.height = `${rect.height}px`;
    c.badge.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    c.badge.style.transform = `translate3d(${rect.left}px, ${rect.top - 22}px, 0)`;
  }

  private closeBox(c: Cursor) {
    c.box?.remove();
    c.badge?.remove();
    c.box = null;
    c.badge = null;
  }

  /* ── flock phase ───────────────────────────────────────────────────────── */

  private enterFlock() {
    this.mode = "flock";
    for (const c of this.cursors) {
      this.closeBox(c);
      c.target = null;
    }
    // Reveal anything the timeline missed.
    for (const tg of this.targets) this.reveal(tg);
    // Settle back to the top.
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  private stepFlock(dt: number) {
    const moving = Math.hypot(this.mouse.x - this.lastMouse.x, this.mouse.y - this.lastMouse.y) > 0.6;
    this.lastMouse.x += (this.mouse.x - this.lastMouse.x) * Math.min(1, dt * 6);
    this.lastMouse.y += (this.mouse.y - this.lastMouse.y) * Math.min(1, dt * 6);

    const t = performance.now() / 1000;
    for (const c of this.cursors) {
      // When the mouse rests, the flock orbits its last position.
      const orbit = moving ? 0 : 1;
      const a = c.agent.angle + t * (0.35 + c.agent.radius / 400);
      const tx = this.lastMouse.x + Math.cos(a) * c.agent.radius * (0.55 + orbit * 0.45);
      const ty = this.lastMouse.y + Math.sin(a) * c.agent.radius * (0.55 + orbit * 0.45);
      this.spring(c, tx, ty, dt, c.agent.k, c.agent.damp);
      this.place(c);
    }
  }

  /* ── physics ───────────────────────────────────────────────────────────── */

  private spring(c: Cursor, tx: number, ty: number, dt: number, k: number, damp: number) {
    c.vx += (tx - c.x) * k * dt;
    c.vy += (ty - c.y) * k * dt;
    const d = Math.pow(damp, dt * 60);
    c.vx *= d;
    c.vy *= d;
    c.x += c.vx * dt * 60;
    c.y += c.vy * dt * 60;
  }

  private place(c: Cursor) {
    c.el.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
  }
}

/* ── singleton + public controls ─────────────────────────────────────────── */

let instance: CursorSwarm | null = null;

export function triggerCursorSwarm() {
  if (!instance) instance = new CursorSwarm();
  // A completed flock remains active; the primary button should replay it,
  // not silently do nothing on the second click.
  if (isSwarmRunning()) instance.replay();
  else instance.start();
}

export function stopCursorSwarm() {
  instance?.stop();
}

export function replayCursorSwarm() {
  if (!instance) instance = new CursorSwarm();
  instance.replay();
}

export function isSwarmRunning() {
  return !!instance && (instance as unknown as { mode: string }).mode !== "idle";
}

declare global {
  interface Window {
    triggerCursorSwarm?: () => void;
    stopCursorSwarm?: () => void;
    replayCursorSwarm?: () => void;
  }
}

export function installSwarmControls() {
  window.triggerCursorSwarm = triggerCursorSwarm;
  window.stopCursorSwarm = stopCursorSwarm;
  window.replayCursorSwarm = replayCursorSwarm;
}
