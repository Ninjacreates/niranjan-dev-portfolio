import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type AnimatedContentProps = {
  children: ReactNode;
  container?: string | HTMLElement;
  distance?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  duration?: number;
  ease?: string;
  initialOpacity?: number;
  animateOpacity?: boolean;
  scale?: number;
  blur?: number;
  rotate?: number;
  tilt?: number;
  threshold?: number;
  delay?: number;
  stagger?: number;
  trigger?: "scroll" | "mount";
  once?: boolean;
  scrub?: boolean | number;
  className?: string;
  style?: CSSProperties;
};

export default function AnimatedContent({
  children, container, distance = 70, direction = "vertical", reverse = false,
  duration = 0.72, ease = "cubic-bezier(.22,1,.36,1)", initialOpacity = 0,
  animateOpacity = true, scale = 1, blur = 0, rotate = 0, tilt = 0,
  threshold = 0.12, delay = 0, stagger = 0, trigger = "scroll", once = true,
  scrub = false, className = "", style,
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroller = typeof container === "string"
      ? document.querySelector<HTMLElement>(container)
      : container || null;
    const targets = stagger > 0 && root.children.length ? Array.from(root.children) as HTMLElement[] : [root];
    const axis = direction === "horizontal" ? "X" : "Y";
    const sign = reverse ? -1 : 1;
    let observer: IntersectionObserver | undefined;
    const timers: number[] = [];
    let cancelled = false;
    const finish = () => targets.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
      el.style.filter = "none";
      el.style.visibility = "visible";
    });
    if (reduce) { finish(); return; }
    const animate = () => {
      if (cancelled) return;
      targets.forEach((el, index) => {
        el.style.visibility = "visible";
        const from = `translate${axis}(${distance * sign}px) scale(${scale}) rotate(${rotate * sign}deg)`;
        el.style.opacity = animateOpacity ? String(initialOpacity) : "1";
        el.style.transform = from;
        if (blur) el.style.filter = `blur(${blur}px)`;
        if (tilt) el.style.transform += direction === "horizontal" ? ` rotateY(${-tilt * sign}deg)` : ` rotateX(${tilt * sign}deg)`;
        const timer = window.setTimeout(() => {
          if (cancelled) return;
          el.animate([
            { opacity: animateOpacity ? initialOpacity : 1, transform: from, filter: blur ? `blur(${blur}px)` : "none" },
            { opacity: 1, transform: "translate(0,0) scale(1) rotate(0deg)", filter: "blur(0px)" },
          ], { duration: duration * 1000, easing: ease, fill: "forwards" }).onfinish = () => {
            el.style.opacity = "1"; el.style.transform = "none"; el.style.filter = "none";
          };
        }, (delay + index * stagger) * 1000);
        timers.push(timer);
      });
    };
    if (trigger === "mount") { animate(); return () => { cancelled = true; timers.forEach(clearTimeout); }; }
    if (!("IntersectionObserver" in window)) { animate(); return () => { cancelled = true; timers.forEach(clearTimeout); }; }
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (scrub) {
          const rect = root.getBoundingClientRect();
          const vh = window.innerHeight;
          const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * (1 + threshold))));
          targets.forEach((el) => {
            el.style.visibility = "visible";
            el.style.opacity = String(animateOpacity ? initialOpacity + (1 - initialOpacity) * progress : 1);
            el.style.transform = `translate${axis}(${distance * sign * (1 - progress)}px) scale(${scale + (1-scale)*progress})`;
          });
          if (progress < 1) return;
        } else animate();
        if (once) observer?.unobserve(root);
      }
    }, { root: scroller, threshold: 0 });
    observer.observe(root);
    const onScroll = () => {
      if (!scrub || cancelled) return;
      const rect = root.getBoundingClientRect();
      const vh = scroller?.clientHeight || window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh * (1 + threshold))));
      targets.forEach((el) => {
        el.style.visibility = "visible";
        el.style.opacity = String(animateOpacity ? initialOpacity + (1 - initialOpacity) * progress : 1);
        el.style.transform = `translate${axis}(${distance * sign * (1-progress)}px) scale(${scale + (1-scale)*progress})`;
      });
    };
    if (scrub) (scroller || window).addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true; observer?.disconnect(); timers.forEach(clearTimeout);
      if (scrub) (scroller || window).removeEventListener("scroll", onScroll);
    };
  }, [container, distance, direction, reverse, duration, ease, initialOpacity, animateOpacity, scale, blur, rotate, tilt, threshold, delay, stagger, trigger, once, scrub]);
  return <div ref={ref} className={`animated-content ${className}`} style={{ visibility: "hidden", ...style }}>{children}</div>;
}
