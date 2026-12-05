import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type MouseEvent,
  type MouseEvent,
} from "react";

export type PillNavItem = {
  label: string;
  href?: string;
  icon?: ReactNode;
  ariaLabel?: string;
};

type PillNavProps = {
  items: PillNavItem[];
  logo?: string | ReactNode;
  logoAlt?: string;
  logoHref?: string;
  activeHref?: string;
  defaultActiveIndex?: number;
  onItemClick?: (item: PillNavItem, index: number, event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  linkComponent?: ElementType;
  theme?: "dark" | "light";
  layout?: "split" | "joined";
  itemStyle?: "pill" | "plain";
  hoverEffect?: "fill" | "glide" | "none";
  indicator?: "dot" | "pill" | "none";
  surface?: "glass" | "solid" | "none";
  size?: "sm" | "md" | "lg";
  highlightColor?: string;
  highlightTextColor?: string;
  barColor?: string;
  textColor?: string;
  bounce?: number;
  stretch?: number;
  collapse?: "auto" | "always" | "never";
  onMenuToggle?: (open: boolean) => void;
  intro?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

export default function PillNav({
  items,
  logo,
  logoAlt = "Logo",
  logoHref = "#top",
  activeHref,
  defaultActiveIndex = 0,
  onItemClick,
  linkComponent = "a",
  theme = "dark",
  layout = "split",
  itemStyle = "pill",
  hoverEffect = "fill",
  indicator = "dot",
  surface = "glass",
  size = "md",
  highlightColor,
  highlightTextColor,
  barColor,
  textColor,
  bounce = 0.3,
  stretch = 0.5,
  collapse = "auto",
  onMenuToggle,
  intro = true,
  ariaLabel = "Main",
  className = "",
  style,
}: PillNavProps) {
  const LinkComponent: any = linkComponent;
  const LinkComponent: any = linkComponent;
  const panelId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const measureListRef = useRef<HTMLUListElement>(null);
  const slotRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [selected, setSelected] = useState(defaultActiveIndex);
  const [collapsed, setCollapsed] = useState(collapse === "always");
  const [open, setOpen] = useState(false);
  const [dotX, setDotX] = useState(0);

  const controlled = activeHref !== undefined;
  const foundIndex = controlled ? items.findIndex((item) => item.href === activeHref) : selected;
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const joined = layout === "joined";
  const palette: Record<string, string> = {
    "--pn-surface": surface === "solid" ? (barColor ?? "var(--ink-2)") : surface === "none" ? "transparent" : (barColor ?? "rgba(20,20,19,.72)"),
    "--pn-text": textColor ?? "var(--ivory-dim)",
    "--pn-strong": textColor ?? "var(--ivory)",
    "--pn-highlight": highlightColor ?? "var(--orange)",
    "--pn-highlight-ink": highlightTextColor ?? "var(--ink)",
    "--pn-edge": "var(--ivory-line)",
    "--pn-h": size === "sm" ? "40px" : size === "lg" ? "54px" : "48px",
    "--pn-x": size === "sm" ? "11px" : size === "lg" ? "19px" : "14px",
    "--pn-font": size === "sm" ? "11px" : size === "lg" ? "14px" : "12px",
    "--pn-bounce": String(Math.max(0, Math.min(1, bounce))),
    "--pn-stretch": String(Math.max(0, Math.min(1, stretch))),
    "--pn-bounce": String(Math.max(0, Math.min(1, bounce))),
    "--pn-stretch": String(Math.max(0, Math.min(1, stretch))),
  };
  if (theme === "light") {
    palette["--pn-surface"] = surface === "none" ? "transparent" : (barColor ?? "rgba(244,240,232,.88)");
    palette["--pn-text"] = textColor ?? "rgba(12,12,11,.62)";
    palette["--pn-strong"] = textColor ?? "#0c0c0b";
    palette["--pn-highlight-ink"] = highlightTextColor ?? "#fff";
    palette["--pn-edge"] = "rgba(12,12,11,.16)";
  }

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const evaluate = () => {
      if (collapse === "always") {
        setCollapsed(true);
        return;
      }
      if (collapse === "never") {
        setCollapsed(false);
        return;
      }
      const needed = (measureListRef.current?.scrollWidth ?? 0)
        + (logoRef.current?.offsetWidth ?? 0) + 58;
      const available = root.clientWidth;
      setCollapsed(needed > available + 1);
    };
    evaluate();
    const observer = new ResizeObserver(evaluate);
    observer.observe(root);
    if (root.parentElement) observer.observe(root.parentElement);
    if (measureRef.current) observer.observe(measureRef.current);
    return () => observer.disconnect();
  }, [collapse, items.length, joined, size]);

  useLayoutEffect(() => {
    const active = slotRefs.current[activeIndex];
    if (active && !collapsed) setDotX(active.offsetLeft + active.offsetWidth / 2);
  }, [activeIndex, collapsed, items.length]);

  useEffect(() => {
    if (!collapsed && open) setOpen(false);
  }, [collapsed, open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      setOpen(false);
      onMenuToggle?.(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      onMenuToggle?.(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onMenuToggle]);

  const spinLogo = () => {
    const mark = logoRef.current?.querySelector<HTMLElement | SVGElement>("svg");
    if (!mark || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    mark.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
      duration: 850,
      easing: "cubic-bezier(.65,0,.25,1)",
    });
  };

  const choose = (
    item: PillNavItem,
    index: number,
    event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
  ) => {
    onItemClick?.(item, index, event);
    if (!controlled) setSelected(index);
    if (collapsed) {
      setOpen(false);
      onMenuToggle?.(false);
    }
  };

  const toggle = () => {
    const next = !open;
    setOpen(next);
    onMenuToggle?.(next);
  };

  const renderLink = (item: PillNavItem, index: number, compact = false) => {
    const common = {
      className: compact ? "pill-nav__row" : "pill-nav__item",
      "aria-current": index === activeIndex ? "page" as const : undefined,
      "aria-label": item.ariaLabel,
      onClick: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => choose(item, index, event),
    };
    const content = <>{item.icon}<span>{item.label}</span></>;
    if (!item.href) return <button type="button" {...common}>{content}</button>;
    return <LinkComponent href={item.href} {...common}>{content}</LinkComponent>;
  };

  return (
    <nav
      ref={rootRef}
      className={["pill-nav", joined ? "pill-nav--joined" : "", intro ? "pill-nav--intro" : "", className].filter(Boolean).join(" ")}
      data-theme={theme}
      data-layout={layout}
      data-items={itemStyle}
      data-hover={hoverEffect}
      data-indicator={indicator}
      data-surface={surface}
      data-collapsed={collapsed ? "" : undefined}
      data-open={open ? "" : undefined}
      aria-label={ariaLabel}
      style={{ ...palette, ...style } as CSSProperties}
    >
      {logo ? (
        <span ref={logoRef} className="pill-nav__logo">
          <a className="pill-nav__logo-link" href={logoHref} aria-label={logoAlt} onPointerEnter={spinLogo}>
            <span className="pill-nav__mark">
              {typeof logo === "string" ? <img src={logo} alt="" draggable={false} /> : logo}
            </span>
          </a>
          <span className="pill-nav__rim" />
        </span>
      ) : null}

      <div className="pill-nav__bar">
        <div className="pill-nav__track" ref={trackRef}>
          <ul className="pill-nav__list">
            {items.map((item, index) => (
              <li
                key={`${item.label}-${index}`}
                ref={(element) => { slotRefs.current[index] = element; }}
                className="pill-nav__slot"
                data-active={index === activeIndex ? "" : undefined}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") event.currentTarget.dataset.hover = "";
                }}
                onPointerLeave={(event) => { delete event.currentTarget.dataset.hover; }}
              >
                {renderLink(item, index)}
              </li>
            ))}
          </ul>
          {indicator === "dot" ? <span className="pill-nav__dot" style={{ left: dotX }} aria-hidden="true" /> : null}
        </div>
      </div>

      <button
        type="button"
        className="pill-nav__toggle"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={toggle}
      >
        <span className="pill-nav__burger" aria-hidden="true"><i /><i /></span>
      </button>

      {collapsed && open ? (
        <div className="pill-nav__panel" id={panelId}>
          <ul className="pill-nav__menu">
            {items.map((item, index) => <li key={`${item.label}-mobile-${index}`}>{renderLink(item, index, true)}</li>)}
          </ul>
          <span className="pill-nav__rim" />
        </div>
      ) : null}

      <div ref={measureRef} className="pill-nav__measure" aria-hidden="true">
        <ul ref={measureListRef} className="pill-nav__list">
          {items.map((item, index) => <li className="pill-nav__slot" key={`${item.label}-measure-${index}`}><span className="pill-nav__item">{item.icon}<span>{item.label}</span></span></li>)}
        </ul>
      </div>
    </nav>
  );
}