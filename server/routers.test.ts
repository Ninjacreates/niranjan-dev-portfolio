import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import {
  profile,
  hero,
  projects,
  interests,
  timeline,
  about,
  marquee,
  mun,
  wishlist,
  nav,
  contact,
} from "../client/src/content";

// This portfolio is a DISPLAY-ONLY site: it has no business tables and no
// business procedures, so there is no data seam to exercise. What CAN break
// silently is the content module — it is the single source of every word on the
// page, and a malformed entry (a missing link target, an empty project title, a
// hero line long enough to overflow) ships a broken page with a green build.
// These tests guard that seam, plus the router's deliberate emptiness.

describe("appRouter", () => {
  it("exposes no business procedures — the site is display-only", () => {
    const procedures = Object.keys(appRouter._def.procedures);
    const business = procedures.filter((p) => !p.startsWith("auth."));
    expect(business).toEqual([]);
  });

  it("keeps the auth surface the platform SDK depends on", () => {
    const procedures = Object.keys(appRouter._def.procedures);
    expect(procedures).toContain("auth.me");
    expect(procedures).toContain("auth.login");
    expect(procedures).toContain("auth.signup");
    expect(procedures).toContain("auth.logout");
  });
});

describe("content: profile", () => {
  it("has the identity fields the page renders", () => {
    expect(profile.name.trim()).not.toBe("");
    expect(profile.wordmark.trim()).not.toBe("");
    expect(profile.descriptor.trim()).not.toBe("");
    expect(profile.grade.trim()).not.toBe("");
    expect(profile.tagline.trim()).not.toBe("");
  });

  it("has a plausible contact email", () => {
    expect(profile.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  it("gives every link a label and a usable href", () => {
    expect(profile.links.length).toBeGreaterThan(0);
    for (const l of profile.links) {
      expect(l.label.trim()).not.toBe("");
      expect(l.href).toMatch(/^(https?:\/\/|mailto:)/);
    }
  });

  it("points the portrait at a real public asset", () => {
    expect(profile.portrait).toMatch(/^\/img\/.+\.(jpg|png|webp)$/);
    expect(profile.portraitAlt.trim().length).toBeGreaterThan(20);
  });
});

describe("content: hero", () => {
  it("has two non-empty hero lines", () => {
    expect(hero.line1.trim()).not.toBe("");
    expect(hero.line2.trim()).not.toBe("");
  });

  it("keeps each hero line short enough to fit one line", () => {
    // Rendered at up to ~7.4vw; past ~22 characters it crowds the 3D column.
    expect(hero.line1.length).toBeLessThanOrEqual(22);
    expect(hero.line2.length).toBeLessThanOrEqual(22);
  });

  it("has two CTAs pointing at real anchors", () => {
    expect(hero.ctas).toHaveLength(2);
    for (const c of hero.ctas) {
      expect(c.label.trim()).not.toBe("");
      expect(c.href).toMatch(/^#[a-z-]+$/);
    }
  });
});

describe("content: projects", () => {
  it("has exactly the four real projects, in order", () => {
    expect(projects.map((p) => p.slug)).toEqual(["clara", "chin-ai", "morni", "morning-kit"]);
  });

  it("marks CLARA as the featured project", () => {
    expect(projects[0].featured).toBe(true);
    expect(projects.filter((p) => p.featured)).toHaveLength(1);
  });

  it("gives every project the fields the card and detail view render", () => {
    for (const p of projects) {
      expect(p.index).toMatch(/^\d{2}$/);
      expect(p.title.trim()).not.toBe("");
      expect(p.subtitle.trim()).not.toBe("");
      expect(p.year).toMatch(/^\d{4}$/);
      expect(p.blurb.trim()).not.toBe("");
      expect(p.detail.length).toBeGreaterThan(0);
      expect(p.stack.length).toBeGreaterThan(0);
      expect(p.status.length).toBeGreaterThan(0);
      expect(p.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  it("uses unique indices and slugs, so React keys cannot collide", () => {
    expect(new Set(projects.map((p) => p.index)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });

  it("labels every status as working or experimental", () => {
    for (const p of projects) {
      for (const s of p.status) {
        expect(["working", "experimental"]).toContain(s.state);
        expect(s.label.trim()).not.toBe("");
      }
    }
  });
});

describe("content: interests", () => {
  it("covers the five interests with distinct art treatments", () => {
    expect(interests.map((i) => i.key)).toEqual(["space", "coding", "robotics", "speaking", "mun"]);
    expect(new Set(interests.map((i) => i.art)).size).toBe(interests.length);
  });

  it("gives every interest a title, line and body", () => {
    for (const i of interests) {
      expect(i.title.trim()).not.toBe("");
      expect(i.line.trim()).not.toBe("");
      expect(i.body.trim()).not.toBe("");
      expect(i.accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });
});

describe("content: MUN", () => {
  it("records exactly the two real achievements", () => {
    expect(mun.achievements).toHaveLength(2);
    expect(mun.achievements[0].award).toBe("BEST DELEGATE");
    expect(mun.achievements[1].award).toBe("6TH PLACE");
  });

  it("does not invent a committee, country or conference name", () => {
    const blob = JSON.stringify(mun).toLowerCase();
    for (const banned of ["committee", "delegate of", "conference 20"]) {
      expect(blob).not.toContain(banned);
    }
  });
});

describe("content: wishlist, nav, contact, timeline, about, marquee", () => {
  it("has the three dream-setup items", () => {
    expect(wishlist.items).toEqual(["MacBook", "Claude", "Unlimited ideas"]);
  });

  it("gives every nav item a label and an anchor", () => {
    expect(nav.length).toBeGreaterThan(0);
    for (const n of nav) {
      expect(n.label.trim()).not.toBe("");
      expect(n.href).toMatch(/^#[a-z-]+$/);
    }
  });

  it("has both contact headings", () => {
    expect(contact.heading1.trim()).not.toBe("");
    expect(contact.heading2.trim()).not.toBe("");
  });

  it("gives every timeline entry a year, title and detail", () => {
    expect(timeline.length).toBeGreaterThan(0);
    for (const t of timeline) {
      expect(t.year.trim()).not.toBe("");
      expect(t.title.trim()).not.toBe("");
      expect(t.detail.trim()).not.toBe("");
    }
  });

  it("has about copy with a heading and at least one paragraph", () => {
    expect(about.heading.trim()).not.toBe("");
    expect(about.paragraphs.length).toBeGreaterThan(0);
    for (const p of about.paragraphs) expect(p.trim()).not.toBe("");
  });

  it("has marquee words, all non-empty", () => {
    expect(marquee.length).toBeGreaterThan(0);
    for (const m of marquee) expect(m.trim()).not.toBe("");
  });
});
