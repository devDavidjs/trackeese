/**
 * XP required to reach a given level.
 * Level 1 = 0 XP, level 2 = 100 XP, level 3 = 400 XP, …
 * Formula matches the level derivation in profiles action: floor(1 + sqrt(xp/100))
 */
export function xpForLevel(level: number): number {
  return 100 * Math.pow(level - 1, 2);
}

/** Derive current level from total XP */
export function levelFromXp(xp: number): number {
  return Math.floor(1 + Math.sqrt(xp / 100));
}

/** XP progress within the current level (0–1) */
export function xpProgress(xp: number): number {
  const level = levelFromXp(xp);
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return (xp - current) / (next - current);
}
