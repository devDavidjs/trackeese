import { describe, it, expect } from "vitest";
import { xpForLevel, levelFromXp, xpProgress } from "@/lib/utils/xp";

// ── xpForLevel ────────────────────────────────────────────────────────────────

describe("xpForLevel", () => {
  it("returns 0 for level 1 (everyone starts at level 1)", () => {
    expect(xpForLevel(1)).toBe(0);
  });

  it("returns 100 for level 2", () => {
    expect(xpForLevel(2)).toBe(100);
  });

  it("returns 400 for level 3", () => {
    expect(xpForLevel(3)).toBe(400);
  });

  it("returns 900 for level 4", () => {
    expect(xpForLevel(4)).toBe(900);
  });

  it("increases with each level", () => {
    for (let l = 1; l <= 10; l++) {
      expect(xpForLevel(l + 1)).toBeGreaterThan(xpForLevel(l));
    }
  });
});

// ── levelFromXp ───────────────────────────────────────────────────────────────

describe("levelFromXp", () => {
  it("returns 1 at 0 XP", () => {
    expect(levelFromXp(0)).toBe(1);
  });

  it("stays at level 1 just below the threshold", () => {
    expect(levelFromXp(99)).toBe(1);
  });

  it("reaches level 2 at exactly 100 XP", () => {
    expect(levelFromXp(100)).toBe(2);
  });

  it("stays at level 2 just below level 3 threshold", () => {
    expect(levelFromXp(399)).toBe(2);
  });

  it("reaches level 3 at 400 XP", () => {
    expect(levelFromXp(400)).toBe(3);
  });

  it("reaches level 4 at 900 XP", () => {
    expect(levelFromXp(900)).toBe(4);
  });

  it("is consistent with xpForLevel (xpForLevel is the inverse)", () => {
    for (let level = 1; level <= 10; level++) {
      expect(levelFromXp(xpForLevel(level))).toBe(level);
    }
  });
});

// ── xpProgress ────────────────────────────────────────────────────────────────

describe("xpProgress", () => {
  it("returns 0 at the very start of level 1", () => {
    expect(xpProgress(0)).toBe(0);
  });

  it("returns 0 at the very start of level 2", () => {
    expect(xpProgress(100)).toBe(0);
  });

  it("returns 0.5 at the halfway point of level 1 (50/100 XP)", () => {
    expect(xpProgress(50)).toBeCloseTo(0.5);
  });

  it("returns 0.5 at the halfway point of level 2 (100+150 = 250 XP)", () => {
    // Level 2 spans 100–400 XP, halfway = 250 XP
    expect(xpProgress(250)).toBeCloseTo(0.5);
  });

  it("always returns a value between 0 and 1 (exclusive of 1)", () => {
    const samples = [0, 50, 99, 100, 250, 399, 400, 850, 899];
    for (const xp of samples) {
      const p = xpProgress(xp);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(1);
    }
  });
});
