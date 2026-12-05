import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./PillNav.css";

export type PillNavItem = { label: string; href?: string; icon?: ReactNode; ariaLabel?: string };
type Props = {
  items: PillNavItem[]; logo?: ReactNode | string; logoAlt?: string; logoHref?: string;
  activeHref?: string; defaultActiveIndex?: number; onItemClick?: (item: PillNavItem, index: number, event: React.MouseEvent) => void;
  theme?: "dark" | "light"; layout?: "split" | "joined"; itemStyle?: "pill" | "plain";
  hoverEffect?: "fill" | "glide" | "none"; indicator?: "dot" | "pill" | "none";
  surface?: "glass" | "solid" | "none"; size?: "sm" | "md" | "lg";
  highlightColor?: string; barColor?: string; textColor?: string; collapse?: "auto" | "always" | "never";
  intro?: boolean; ariaLabel?: string; className?: string; style?: CSSProperties;
};
export default function PillNav({
  items, logo, logoAlt = "Logo", logoHref = "#top", activeHref, defaultActiveIndex = 0,
  onItemClick, theme = "dark", layout = "split", itemStyle = "pill", hoverEffect = "fill",
  indicator = "dot", surface = "glass", size = "md", highlightColor = "#D7FF2E",
  barColor, textColor, collapse = "auto", intro = true, ariaLabel = "Main", className = "", style,
}: Props) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(defaultActiveIndex);
  const [collapsed, setCollapsed] = useState(collapse === "always");
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(-1);
  const activeIndex = activeHref !== undefined ? items.findIndex((item) => item.href === activeHref) : selected;
  useEffect(() => {
    if (collapse === "always") { setCollapsed(true); return; }
    if (collapse === "never") { setCollapsed(false); return; }
    const node = root.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setCollapsed(node.scrollWidth > node.parentElement!.clientWidth));
    observer.observe(node.parentElement || node);
    return () => observer.disconnect();
  }, [collapse, items.length]);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", key); };
  }, [open]);
  const vars = {
    "--pn-highlight": highlightColor, "--pn-bar": barColor || (theme === "dark" ? "rgba(38,35,46,.72)" : "rgba(245,245,247,.88)"),
    "--pn-text": textColor || (theme === "dark" ? "#f4f0e8" : "#171717"),
    "--pn-muted": theme === "dark" ? "rgba(244,240,232,.64)" : "rgba(23,23,23,.62)",
  } as CSSProperties;
  const choose = (item: PillNavItem, index: number, event: React.MouseEvent) => {
    onItemClick?.(item, index, event); if (activeHref === undefined) setSelected(index); setOpen(false);
  };
  const link = (item: PillNavItem, index: number, mobile = false) => {
    const current = index === activeIndex;
    const content = <>{item.icon}<span>{item.label}</span>{!mobile && indicator === "dot" && current ? <i className="pill-nav__active-dot" /> : null}</>;
    const props = { className: `pill-nav__item${current ? " is-active" : ""}`, "aria-current": current ? "page" as const : undefined, "aria-label": item.ariaLabel, onClick: (event: React.MouseEvent) => choose(item,index,event) };
    return item.href
      ? <a key={item.label} href={item.href} {...props}>{content}</a>
      : <button key={item.label} type="button" {...props}>{content}</button>;
  };
  return <nav ref={root} className={`pill-nav pill-nav--${layout} pill-nav--${size} pill-nav--${theme} pill-nav--${surface} ${className}`} style={{...vars,...style}} aria-label={ariaLabel} data-intro={intro}>
    {logo ? <a className="pill-nav__logo" href={logoHref} aria-label={logoAlt}>{typeof logo === "string" ? <img src={logo} alt="" /> : logo}</a> : null}
    {!collapsed ? <div className="pill-nav__bar"><ul className="pill-nav__list">{items.map((item,index)=><li key={item.label} onMouseEnter={()=>setHovered(index)} onMouseLeave={()=>setHovered(-1)}>{link(item,index)}</li>)}</ul></div> : null}
    {collapsed ? <button className="pill-nav__toggle" type="button" aria-expanded={open} aria-controls={id} aria-label={open ? "Close menu" : "Open menu"} onClick={()=>setOpen(v=>!v)}><span/><span/></button> : null}
    {collapsed && open ? <div className="pill-nav__panel" id={id}><ul>{items.map((item,index)=><li key={item.label}>{link(item,index,true)}</li>)}</ul></div> : null}
  </nav>;
}
