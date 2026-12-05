import { useEffect, useRef, useState, lazy, Suspense, useCallback } from "react";
import { LogoMark } from "@/components/branding/Logo";
import AnimatedContent from "@/components/react-bits/AnimatedContent";
import PillNav from "@/components/react-bits/PillNav";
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