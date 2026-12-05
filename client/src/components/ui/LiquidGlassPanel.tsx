import { useEffect, useRef, useState, type ReactNode } from "react";
import { GlassContainer, glassSupported, type GlassOptions } from "@/lib/liquidGlass";

type Props = GlassOptions & {
  children: ReactNode;
  id?: string;
  className?: string;
  /** Extra class applied to the in-flow content layer. */
  contentClassName?: string;
  as?: "div" | "nav" | "section" | "article";
};

/**
 * A progressive Liquid Glass panel.
 *
 * The WebGL canvas is mounted in an absolutely positioned background host.
 * Content stays in normal document flow above it, so the panel always gets
 * its correct intrinsic height even while WebGL is loading or unavailable.
 * A CSS frosted-glass layer is present until the shader is ready and remains
 * as the fallback on browsers without WebGL.
 */
export function LiquidGlassPanel({
  children,
  id,
  className = "",
  contentClassName = "",
  as: Tag = "div",
  ...options
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "webgl" | "css">("pending");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (!glassSupported()) {
      setMode("css");
      return;
    }

    const container = new GlassContainer(options);
    container.mount(host);

    const poll = window.setInterval(() => {
      if (container.failed) {
        setMode("css");
        window.clearInterval(poll);
      } else if (container.ready) {
        setMode("webgl");
        window.clearInterval(poll);
      }
    }, 120);

    const ro = new ResizeObserver(() => container.updateSize());
    ro.observe(host);

    return () => {
      window.clearInterval(poll);
      ro.disconnect();
      container.dispose();
    };
    // Glass options are fixed for this mounted panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Tag
      id={id}
      className={`lg-panel ${mode !== "webgl" ? "lg-panel--css" : ""} ${className}`}
      data-glass={mode}
    >
      <div ref={hostRef} className="lg-host-slot" aria-hidden="true" />
      <div className={contentClassName}>{children}</div>
    </Tag>
  );
}

export default LiquidGlassPanel;
