/**
 * Coordinated portfolio build swarm.
 *
 * The agents do not wander or reveal the page on a timer. The whole team
 * surveys the canvas, travels to each real section, takes fixed positions
 * around its edges, draws a live build frame, and only then reveals it.
 * Sections are processed in DOM order; none are force-revealed at the end.
 *
 * Public controls: window.triggerCursorSwarm() / stopCursorSwarm() / replayCursorSwarm()
 */

export type Agent = {
  name: string;
  color: string;
  k: number;
  damp: number;
  radius: number;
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

type BuildStage = "survey" | "layout" | "assemble" | "polish" | "qa" | "complete" | "paused";

type Target = {
  el: HTMLElement;
  phase: string;
  label: string;
  revealed: boolean;
};

type Cursor = {
  agent: Agent;
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

type SwarmUpdate = {
  stage: BuildStage;
  section: string;
  completed: number;
  total: number;
  progress: number;
};

const SVG_POINTER = (color: string) => `
<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
  <path d="M4 2.2 L4 20.4 L9.1 15.6 L12.4 22.4 L15.2 21.1 L11.9 14.4 L18.6 14.2 Z"
        fill="${color}" stroke="#0C0C0B" stroke-width="1.3" stroke-linejoin="round"/>
</svg>`;

const PHASE_LABELS: Record<string, string> = {
  nav: "Navigation",
  hero: "Hero / first impression",
  about: "About / story",
  work: "Projects / case studies",
  projects: "Projects / case studies",
  interests: "Interests / explorations",
  mun: "MUN showcase",
  wishlist: "Dream setup / agent studio",
  contact: "Contact",
  footer: "Footer / final details",
};

const emit = (detail: SwarmUpdate) => {
  window.dispatchEvent(new CustomEvent<SwarmUpdate>("portfolio:swarm-update", { detail }));
};

export class CursorSwarm {
  private cursors: Cursor[] = [];
  private targets: Target[] = [];
  private raf = 0;
  private lastT = 0;
  private mode: "idle" | "building" = "idle";
  private stage: BuildStage = "survey";
  private stageStartedAt = 0;
  private activeIndex = -1;
  private workProgress = 0;
  private lastProgressEmit = 0;
  private scrollTarget = 0;
  private root: HTMLDivElement | null = null;
  private box: HTMLDivElement | null = null;
  private badge: HTMLDivElement | null = null;
  private progressFill: HTMLDivElement | null = null;
  private savedScrollBehavior = "";
  private reduced = false;

  private onResize = () => this.measure();
  private onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    } else if (this.mode !== "idle" && !this.raf) {
      this.lastT = performance.now();
      this.loop(this.lastT);
    }
  };

  start() {
    if (this.mode !== "idle") return;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (this.reduced) {
      document.querySelectorAll<HTMLElement>("[data-swarm]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      emit({ stage: "complete", section: "Reduced-motion mode", completed: 0, total: 0, progress: 100 });
      return;
    }

    this.measure();
    if (!this.targets.length) return;

    this.savedScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    document.documentElement.classList.add("swarm-mode");

    this.root = document.createElement("div");
    this.root.className = "swarm-layer";
    this.root.setAttribute("aria-hidden", "true");
    document.body.appendChild(this.root);

    this.buildCursors();
    window.addEventListener("resize", this.onResize, { passive: true });
    document.addEventListener("visibilitychange", this.onVisibility);

    this.mode = "building";
    this.stage = "survey";
    this.stageStartedAt = performance.now();
    this.activeIndex = -1;
    this.workProgress = 0;
    this.lastProgressEmit = 0;
    this.lastT = this.stageStartedAt;
    window.scrollTo(0, 0);
    emit({ stage: "survey", section: "Mapping the page structure", completed: 0, total: this.targets.length, progress: 0 });
    this.loop(this.lastT);
  }

  stop() {
    if (this.mode === "idle") return;
    this.cleanup(true);
    emit({
      stage: "paused",
      section: this.activeIndex >= 0 ? this.targets[this.activeIndex]?.label ?? "Build paused" : "Build paused",
      completed: this.targets.filter((target) => target.revealed).length,
      total: this.targets.length,
      progress: this.targets.length ? Math.round((this.targets.filter((target) => target.revealed).length / this.targets.length) * 100) : 0,
    });
  }

  replay() {
    this.stop();
    window.setTimeout(() => this.start(), 80);
  }

  private cleanup(resetTargets: boolean) {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.box?.remove();
    this.badge?.remove();
    this.root?.remove();
    this.box = null;
    this.badge = null;
    this.progressFill = null;
    this.root = null;
    this.cursors = [];

    document.documentElement.classList.remove("swarm-mode");
    document.documentElement.style.scrollBehavior = this.savedScrollBehavior;
    if (resetTargets) {
      document.querySelectorAll<HTMLElement>("[data-swarm]").forEach((el) => {
        el.style.removeProperty("opacity");
        el.style.removeProperty("transform");
        el.style.removeProperty("transition");
      });
    }
    this.mode = "idle";
  }

  private buildCursors() {
    const count = window.innerWidth < 700 ? 4 : AGENTS.length;
    for (let i = 0; i < count; i++) {
      const agent = AGENTS[i];
      const el = document.createElement("div");
      el.className = "swarm-cursor";
      el.style.setProperty("--agent", agent.color);
      el.innerHTML = `
        <span class="swarm-glow"></span>
        ${SVG_POINTER(agent.color)}
        <span class="swarm-pill">${agent.name}</span>`;

      const x = window.innerWidth / 2;
      const y = 110 + (i % 2) * 24;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      this.root!.appendChild(el);
      this.cursors.push({ agent, el, x, y, vx: 0, vy: 0 });
    }
  }

  private measure() {
    this.targets = Array.from(document.querySelectorAll<HTMLElement>("[data-swarm]")).map((el) => {
      const phase = el.dataset.swarmPhase || "section";
      return {
        el,
        phase,
        label: PHASE_LABELS[phase] ?? phase.replace(/[-_]/g, " "),
        revealed: false,
      };
    });
  }

  private loop = (t: number) => {
    if (this.mode !== "building") return;
    const dt = Math.min((t - this.lastT) / 1000, 0.05);
    this.lastT = t;
    this.stepBuild(t, dt);
    if (this.mode === "building") this.raf = requestAnimationFrame(this.loop);
  };

  private stepBuild(now: number, dt: number) {
    if (this.stage === "survey") {
      const p = Math.min(1, (now - this.stageStartedAt) / 650);
      const eased = 1 - Math.pow(1 - p, 3);
      this.cursors.forEach((cursor, i) => {
        const tx = window.innerWidth / 2 + ((i % 4) - 1.5) * 30;
        const ty = 112 + Math.floor(i / 4) * 30;
        this.spring(cursor, tx, ty, dt, 7.5, 0.84);
        this.place(cursor);
      });
      if (p >= 1) this.beginTarget(0, now);
      return;
    }

    if (this.stage === "qa") {
      this.cursors.forEach((cursor, i) => {
        const tx = window.innerWidth / 2 + ((i % 4) - 1.5) * 24;
        const ty = 82 + Math.floor(i / 4) * 18;
        this.spring(cursor, tx, ty, dt, 8, 0.84);
        this.place(cursor);
      });
      if (now - this.stageStartedAt > 850) this.finish();
      return;
    }

    const target = this.targets[this.activeIndex];
    if (!target) return;

    const currentScroll = window.scrollY;
    if (Math.abs(this.scrollTarget - currentScroll) > 1) {
      window.scrollTo(0, currentScroll + (this.scrollTarget - currentScroll) * Math.min(1, dt * 5));
    }

    const rect = target.el.getBoundingClientRect();
    const visible = this.visibleRect(rect);
    const anchors = this.anchors(visible);
    this.cursors.forEach((cursor, i) => {
      const point = anchors[i % anchors.length];
      this.spring(cursor, point.x, point.y, dt, 8.5, 0.82);
      this.place(cursor);
    });
    this.updateBox(visible);

    if (this.stage === "layout") {
      const settled = Math.abs(this.scrollTarget - window.scrollY) < 4 &&
        this.cursors.every((cursor, i) => {
          const point = anchors[i % anchors.length];
          return Math.hypot(cursor.x - point.x, cursor.y - point.y) < 42;
        });
      if (settled || now - this.stageStartedAt > 2400) {
        this.stage = "assemble";
        this.stageStartedAt = now;
        this.workProgress = 0;
        this.lastProgressEmit = 0;
        this.setBadgeText("ASSEMBLING · 0%");
        this.emitProgress();
      }
      return;
    }

    if (this.stage === "assemble") {
      this.workProgress = Math.min(1, (now - this.stageStartedAt) / 1050);
      if (this.progressFill) this.progressFill.style.width = `${this.workProgress * 100}%`;
      this.setBadgeText(`BUILDING · ${Math.round(this.workProgress * 100)}%`);

      // The cursor team traces a measured clockwise pass around the real block.
      const sweep = this.workProgress * Math.PI * 2;
      this.cursors.forEach((cursor, i) => {
        const point = anchors[i % anchors.length];
        const nudge = Math.sin(sweep + i * 0.7) * 3;
        this.spring(cursor, point.x + nudge, point.y + nudge, dt, 7.5, 0.84);
        this.place(cursor);
      });

      if (now - this.lastProgressEmit > 110) {
        this.lastProgressEmit = now;
        this.emitProgress();
      }
      if (this.workProgress >= 1) {
        this.reveal(target);
        this.stage = "polish";
        this.stageStartedAt = now;
        emit({
          stage: "polish",
          section: target.label,
          completed: this.targets.filter((item) => item.revealed).length,
          total: this.targets.length,
          progress: Math.round((this.targets.filter((item) => item.revealed).length / this.targets.length) * 100),
        });
      }
      return;
    }

    if (this.stage === "polish" && now - this.stageStartedAt > 360) {
      this.box?.remove();
      this.badge?.remove();
      this.box = null;
      this.badge = null;
      this.progressFill = null;
      this.beginTarget(this.activeIndex + 1, now);
    }
  }

  private beginTarget(index: number, now: number) {
    if (index >= this.targets.length) {
      this.stage = "qa";
      this.stageStartedAt = now;
      this.scrollTarget = 0;
      emit({
        stage: "qa",
        section: "Checking the complete page",
        completed: this.targets.length,
        total: this.targets.length,
        progress: 100,
      });
      return;
    }

    this.activeIndex = index;
    const target = this.targets[index];
    target.revealed = false;
    const rect = target.el.getBoundingClientRect();
    this.scrollTarget = Math.max(0, rect.top + window.scrollY - window.innerHeight * 0.17);
    this.stage = "layout";
    this.stageStartedAt = now;
    this.openBox();
    emit({
      stage: "layout",
      section: target.label,
      completed: this.targets.filter((item) => item.revealed).length,
      total: this.targets.length,
      progress: Math.round((this.targets.filter((item) => item.revealed).length / this.targets.length) * 100),
    });
  }

  private visibleRect(rect: DOMRect) {
    const left = Math.max(18, Math.min(window.innerWidth - 18, rect.left));
    const right = Math.max(left + 24, Math.min(window.innerWidth - 18, rect.right));
    const top = Math.max(78, Math.min(window.innerHeight - 24, rect.top));
    const bottom = Math.max(top + 24, Math.min(window.innerHeight - 24, rect.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  private anchors(rect: { left: number; top: number; right: number; bottom: number; width: number; height: number }) {
    const midX = rect.left + rect.width / 2;
    const midY = rect.top + rect.height / 2;
    return [
      { x: rect.left, y: rect.top },
      { x: midX, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.right, y: midY },
      { x: rect.right, y: rect.bottom },
      { x: midX, y: rect.bottom },
      { x: rect.left, y: rect.bottom },
      { x: rect.left, y: midY },
    ];
  }

  private openBox() {
    this.box = document.createElement("div");
    this.box.className = "swarm-box";
    this.box.innerHTML = `
      <i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i>
      <span class="swarm-progress-track"><span class="swarm-progress-fill"></span></span>`;
    this.root!.appendChild(this.box);
    this.progressFill = this.box.querySelector<HTMLSpanElement>(".swarm-progress-fill");

    this.badge = document.createElement("div");
    this.badge.className = "swarm-badge";
    this.root!.appendChild(this.badge);
    this.setBadgeText("LAYOUT · ALIGNING");
  }

  private updateBox(rect: { left: number; top: number; width: number; height: number }) {
    if (!this.box || !this.badge) return;
    this.box.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    this.box.style.width = `${rect.width}px`;
    this.box.style.height = `${rect.height}px`;
    this.badge.style.transform = `translate3d(${rect.left}px, ${Math.max(58, rect.top - 24)}px, 0)`;
  }

  private setBadgeText(text: string) {
    if (this.badge) this.badge.textContent = text;
  }

  private emitProgress() {
    const target = this.targets[this.activeIndex];
    emit({
      stage: this.stage,
      section: target?.label ?? "Building",
      completed: this.targets.filter((item) => item.revealed).length,
      total: this.targets.length,
      progress: Math.round((this.targets.filter((item) => item.revealed).length / this.targets.length) * 100),
    });
  }

  private reveal(target: Target) {
    if (target.revealed) return;
    target.revealed = true;
    target.el.style.transition = "opacity 520ms cubic-bezier(0.16,1,0.3,1), transform 520ms cubic-bezier(0.16,1,0.3,1)";
    target.el.style.opacity = "1";
    target.el.style.transform = "none";
  }

  private finish() {
    emit({ stage: "complete", section: "All sections assembled · quality check complete", completed: this.targets.length, total: this.targets.length, progress: 100 });
    // The crew clocks out. No endless orbiting or random cursor movement.
    this.cleanup(false);
  }

  private spring(cursor: Cursor, tx: number, ty: number, dt: number, k: number, damp: number) {
    cursor.vx += (tx - cursor.x) * k * dt;
    cursor.vy += (ty - cursor.y) * k * dt;
    const damping = Math.pow(damp, dt * 60);
    cursor.vx *= damping;
    cursor.vy *= damping;
    cursor.x += cursor.vx * dt * 60;
    cursor.y += cursor.vy * dt * 60;
  }

  private place(cursor: Cursor) {
    cursor.el.style.transform = `translate3d(${cursor.x}px, ${cursor.y}px, 0)`;
  }
}

let instance: CursorSwarm | null = null;

export function triggerCursorSwarm() {
  if (!instance) instance = new CursorSwarm();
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
