import { SwarmCursors } from "./swarm-cursors.js";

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
type SwarmUpdate = {
  stage: BuildStage;
  section: string;
  completed: number;
  total: number;
  progress: number;
};

const emit = (detail: SwarmUpdate) => {
  window.dispatchEvent(new CustomEvent<SwarmUpdate>("portfolio:swarm-update", { detail }));
};

let instance: SwarmCursors | null = null;
let companionLayer: HTMLDivElement | null = null;
let companionFrame = 0;
let pointerTrackingInstalled = false;
let spawnAfterRestore = false;
let completedNormally = false;
let lastTotal = 0;
let lastFollowedRow = -1;
let previousScrollBehavior: string | null = null;
let launchFrame = 0;
let pointer = { x: 0, y: 0 };

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function trackPointer(event: PointerEvent) {
  pointer = { x: event.clientX, y: event.clientY };
}

function restoreScrollBehavior() {
  if (previousScrollBehavior !== null) {
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
    previousScrollBehavior = null;
  }
}

function followBuildRow(swarm: SwarmCursors, row: number) {
  if (row <= lastFollowedRow) return;
  lastFollowedRow = row;
  const item = (swarm as unknown as { rowList?: Array<Array<{ y: number }>> }).rowList?.[row]?.[0];
  const page = document.querySelector<HTMLElement>(".page");
  if (!item || !page) return;
  const pageTop = page.getBoundingClientRect().top + window.scrollY;
  const rowTop = pageTop + item.y;
  const lowerViewportEdge = window.scrollY + window.innerHeight * 0.68;
  if (rowTop > lowerViewportEdge) {
    window.scrollTo({ top: Math.max(0, rowTop - window.innerHeight * 0.3), behavior: "smooth" });
  }
}

function stopCompanions() {
  if (companionFrame) cancelAnimationFrame(companionFrame);
  companionFrame = 0;
  companionLayer?.remove();
  companionLayer = null;
}

function startCompanions() {
  stopCompanions();
  const compact = window.matchMedia("(max-width: 700px)").matches;
  const roster = AGENTS.slice(0, compact ? 4 : AGENTS.length);
  const layer = document.createElement("div");
  layer.className = "swarm-companion-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);
  companionLayer = layer;

  const cursors = roster.map((agent, index) => {
    const el = document.createElement("div");
    el.className = "swarm-companion-cursor";
    el.style.setProperty("--agent", agent.color);
    const glow = document.createElement("span");
    glow.className = "swarm-companion-glow";
    const pointerMark = document.createElement("span");
    pointerMark.className = "swarm-companion-mark";
    pointerMark.innerHTML = `<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true"><path d="M4 2.2 L4 20.4 L9.1 15.6 L12.4 22.4 L15.2 21.1 L11.9 14.4 L18.6 14.2 Z" fill="${agent.color}" stroke="#0C0C0B" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
    const label = document.createElement("span");
    label.className = "swarm-companion-label";
    label.textContent = agent.name;
    el.append(glow, pointerMark, label);
    layer.appendChild(el);
    const angle = (index / roster.length) * Math.PI * 2;
    return { el, angle, x: pointer.x, y: pointer.y };
  });

  let previous = performance.now();
  const tick = (now: number) => {
    if (!companionLayer) return;
    const dt = Math.min(0.05, (now - previous) / 1000 || 0.016);
    previous = now;
    const drift = Math.sin(now * 0.00022) * 0.07;
    cursors.forEach((cursor, index) => {
      const angle = cursor.angle + drift;
      const radius = 42 + (index % 3) * 13;
      const tx = clamp(pointer.x + Math.cos(angle) * radius, 14, window.innerWidth - 34);
      const ty = clamp(pointer.y + Math.sin(angle) * radius, 14, window.innerHeight - 34);
      const follow = 1 - Math.exp(-dt * 8.5);
      cursor.x += (tx - cursor.x) * follow;
      cursor.y += (ty - cursor.y) * follow;
      cursor.el.style.transform = `translate3d(${cursor.x.toFixed(1)}px, ${cursor.y.toFixed(1)}px, 0)`;
    });
    companionFrame = requestAnimationFrame(tick);
  };
  companionFrame = requestAnimationFrame(tick);
}

function createBuild() {
  const page = document.querySelector<HTMLElement>(".page");
  if (!page) return null;
  const background = getComputedStyle(page).getPropertyValue("--ink").trim() || "#0c0c0b";
  const compact = window.matchMedia("(max-width: 700px)").matches;
  const swarm = new SwarmCursors({
    target: page,
    background,
    cursors: compact ? 4 : 8,
    speed: 16,
    sound: false,
    names: AGENTS.map((agent) => agent.name),
    palette: AGENTS.map((agent) => agent.color),
    restoreOnFinish: true,
    restoreDelay: 440,
  });

  swarm.on("start", (total) => {
    lastTotal = total;
    emit({
      stage: "layout",
      section: "Blueprint mapped · preparing boxes, text and media",
      completed: 0,
      total,
      progress: 0,
    });
  });
  swarm.on("progress", ({ done, total, row, rows }) => {
    lastTotal = total;
    emit({
      stage: "assemble",
      section: `Speedrun · rebuilding row ${Math.min(row + 1, rows)} / ${rows}`,
      completed: done,
      total,
      progress: total ? Math.round((done / total) * 100) : 0,
    });
    followBuildRow(swarm, row);
  });
  swarm.on("done", ({ items } = {}) => {
    completedNormally = true;
    lastTotal = items ?? lastTotal;
    emit({
      stage: "qa",
      section: "Final quality pass · restoring the real portfolio",
      completed: lastTotal,
      total: lastTotal,
      progress: 100,
    });
  });
  swarm.on("restored", () => {
    restoreScrollBehavior();
    if (!spawnAfterRestore || !completedNormally) return;
    emit({
      stage: "complete",
      section: "Build complete · your agents are staying with you",
      completed: lastTotal,
      total: lastTotal,
      progress: 100,
    });
    if (!prefersReducedMotion()) startCompanions();
    completedNormally = false;
  });
  return swarm;
}

function startBuild() {
  restoreScrollBehavior();
  stopCompanions();
  spawnAfterRestore = true;
  completedNormally = false;
  lastTotal = 0;
  lastFollowedRow = -1;
  if (launchFrame) cancelAnimationFrame(launchFrame);

  if (prefersReducedMotion()) {
    spawnAfterRestore = false;
    emit({
      stage: "complete",
      section: "Build animation skipped · reduced-motion preference is on",
      completed: 0,
      total: 0,
      progress: 100,
    });
    return;
  }

  emit({
    stage: "survey",
    section: "Scanning the real page into a build blueprint",
    completed: 0,
    total: 0,
    progress: 0,
  });
  // Start at the top, then let the active row guide the viewport down the real page.
  previousScrollBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  launchFrame = requestAnimationFrame(() => {
    launchFrame = 0;
    restoreScrollBehavior();
    instance = createBuild();
    if (!instance) {
      emit({ stage: "paused", section: "Could not find the portfolio page", completed: 0, total: 0, progress: 0 });
      return;
    }
    void instance.play();
  });
}

export function triggerCursorSwarm() {
  if (isSwarmRunning()) {
    replayCursorSwarm();
    return;
  }
  startBuild();
}

export function replayCursorSwarm() {
  spawnAfterRestore = false;
  completedNormally = false;
  stopCompanions();
  instance?.stop();
  if (launchFrame) cancelAnimationFrame(launchFrame);
  launchFrame = 0;
  restoreScrollBehavior();
  if (launchFrame) cancelAnimationFrame(launchFrame);
  launchFrame = 0;
  restoreScrollBehavior();
  instance = null;
  window.setTimeout(startBuild, 90);
}

export function stopCursorSwarm() {
  if (launchFrame) cancelAnimationFrame(launchFrame);
  launchFrame = 0;
  restoreScrollBehavior();
  spawnAfterRestore = false;
  completedNormally = false;
  instance?.stop();
  instance = null;
  stopCompanions();
  emit({
    stage: "paused",
    section: "Agents dismissed · the real portfolio is restored",
    completed: lastTotal,
    total: lastTotal,
    progress: lastTotal ? 100 : 0,
  });
}

export function isSwarmRunning() {
  return !!instance && (instance.state === "playing" || instance.state === "done");
}

declare global {
  interface Window {
    triggerCursorSwarm?: () => void;
    stopCursorSwarm?: () => void;
    replayCursorSwarm?: () => void;
  }
}

export function installSwarmControls() {
  if (!pointerTrackingInstalled) {
    pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    window.addEventListener("pointermove", trackPointer, { passive: true });
    pointerTrackingInstalled = true;
  }
  window.triggerCursorSwarm = triggerCursorSwarm;
  window.stopCursorSwarm = stopCursorSwarm;
  window.replayCursorSwarm = replayCursorSwarm;
}