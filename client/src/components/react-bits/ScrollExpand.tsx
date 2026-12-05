import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import "./ScrollExpand.css";

type Props = {
  title?: string; scrollHint?: string; startWidth?: number; startHeight?: number;
  startRadius?: number; endRadius?: number; scrollDistance?: number; holdDistance?: number;
  smoothing?: number; enabled?: boolean; children?: ReactNode; className?: string; style?: CSSProperties;
};

export default function ScrollExpand({
  title = "", scrollHint = "SCROLL TO EXPAND", startWidth = 78, startHeight = 70,
  startRadius = 28, endRadius = 0, scrollDistance = 0.9, holdDistance = 0.22,
  smoothing = 0.08, enabled = true, children, className = "", style,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rootEl = root.current, trackEl = track.current, stageEl = stage.current, frameEl = frame.current;
    if (!rootEl || !trackEl || !stageEl || !frameEl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, current = 0, target = 0, height = 0;
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const smooth = (a: number, b: number, v: number) => { const t = clamp((v-a)/(b-a || .0001),0,1); return t*t*(3-2*t); };
    const measure = () => {
      height = window.innerHeight;
      stageEl.style.height = height + "px";
      trackEl.style.height = height * (1 + Math.max(.1, scrollDistance) + Math.max(0, holdDistance)) + "px";
    };
    const read = () => !enabled || reduced ? 1 : clamp(-trackEl.getBoundingClientRect().top / (height * Math.max(.1, scrollDistance)),0,1);
    const apply = (v: number) => {
      const p = smooth(0,1,v), w = startWidth+(100-startWidth)*p, h = startHeight+(100-startHeight)*p;
      const x = Math.max(0,(100-w)/2), y = Math.max(0,(100-h)/2), r = startRadius+(endRadius-startRadius)*p;
      frameEl.style.clipPath = "inset("+y+"% "+x+"% "+y+"% "+x+"% round "+r+"px)";
      frameEl.style.borderRadius = r+"px";
      const out = smooth(.36,.82,v), reveal = smooth(.62,.96,v);
      if (heading.current) { heading.current.style.opacity = String(1-out); heading.current.style.transform = "translateY("+(-24*out)+"px) scale("+(1+.04*out)+")"; }
      if (hint.current) hint.current.style.opacity = String(1-smooth(0,.14,v));
      if (overlay.current) { overlay.current.style.opacity = String(reveal); overlay.current.style.transform = "translateY("+(16*(1-reveal))+"px)"; }
      rootEl.style.setProperty("--scroll-expand-progress",String(p));
    };
    const tick = () => {
      current += (target-current) * (smoothing<=0 || reduced ? 1 : 1-Math.exp(-1/(60*smoothing)));
      if (Math.abs(target-current)<.0005) { current=target; raf=0; } else raf=requestAnimationFrame(tick);
      apply(current);
    };
    const onScroll = () => { target=read(); if (reduced || smoothing<=0) { current=target; apply(current); } else if (!raf) raf=requestAnimationFrame(tick); };
    const onResize = () => { measure(); target=read(); current=target; apply(current); };
    measure(); target=read(); current=target; apply(current);
    window.addEventListener("scroll",onScroll,{passive:true}); window.addEventListener("resize",onResize);
    const ro = new ResizeObserver(onResize); ro.observe(rootEl);
    return () => { if (raf) cancelAnimationFrame(raf); window.removeEventListener("scroll",onScroll); window.removeEventListener("resize",onResize); ro.disconnect(); };
  },[enabled,endRadius,holdDistance,scrollDistance,smoothing,startHeight,startRadius,startWidth]);

  return <section ref={root} className={"scroll-expand "+className} style={style} aria-label="Scroll expansion feature">
    <div ref={track} className="scroll-expand__track"><div ref={stage} className="scroll-expand__stage">
      <div ref={frame} className="scroll-expand__frame">
        <div className="scroll-expand__art" aria-hidden="true"><span className="scroll-expand__orbit scroll-expand__orbit--one"/><span className="scroll-expand__orbit scroll-expand__orbit--two"/><span className="scroll-expand__crosshair"/><span className="scroll-expand__art-mark">N<span>.</span></span><span className="scroll-expand__art-caption mono">N-ORBIT / FIELD 001</span></div>
        <div className="scroll-expand__scrim"/>
        {children ? <div ref={overlay} className="scroll-expand__overlay">{children}</div> : null}
      </div>
      {title ? <div ref={heading} className="scroll-expand__title">{title}</div> : null}
      {scrollHint ? <div ref={hint} className="scroll-expand__hint mono">{scrollHint}<span>↓</span></div> : null}
    </div></div>
  </section>;
}
