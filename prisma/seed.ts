import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { subDays, format } from "date-fns";
import path from "path";

// Resolve an absolute file: URL for the SQLite database
function resolveDbUrl(): string {
  const raw = process.env.DATABASE_URL ?? "file:./dev.db";
  if (raw.startsWith("file:")) {
    const rel = raw.slice(5);
    const abs = path.resolve(process.cwd(), rel);
    return `file:${abs}`;
  }
  return raw;
}

const adapter = new PrismaBetterSqlite3({ url: resolveDbUrl() });
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);

function isoDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

async function main() {
  console.log("🌱 Seeding database...");

  // ── Wipe existing data ──────────────────────────────────────────────────────
  await prisma.streak.deleteMany();
  await prisma.habitLog.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.habit.deleteMany();
  await prisma.category.deleteMany();
  await prisma.profile.deleteMany();

  // ── Profiles ────────────────────────────────────────────────────────────────
  const alice = await prisma.profile.create({
    data: {
      name: "Alice",
      avatar: "🧘",
      color: "#6366f1",
      xp: 1240,
      level: 5,
      settings: JSON.stringify({
        weekStartDay: 1,
        defaultView: "dashboard",
        theme: "system",
      }),
    },
  });

  const bob = await prisma.profile.create({
    data: {
      name: "Bob",
      avatar: "🏃",
      color: "#f43f5e",
      xp: 580,
      level: 3,
      settings: JSON.stringify({
        weekStartDay: 0,
        defaultView: "dashboard",
        theme: "dark",
      }),
    },
  });

  console.log(`  ✔ Profiles: ${alice.name}, ${bob.name}`);

  // ── Categories ──────────────────────────────────────────────────────────────
  const healthCat = await prisma.category.create({
    data: { name: "Health", icon: "💪", color: "#22c55e", profileId: alice.id },
  });
  const mindCat = await prisma.category.create({
    data: { name: "Mindfulness", icon: "🧠", color: "#8b5cf6", profileId: alice.id },
  });
  const learningCat = await prisma.category.create({
    data: { name: "Learning", icon: "📚", color: "#f59e0b", profileId: alice.id },
  });
  const fitnessCat = await prisma.category.create({
    data: { name: "Fitness", icon: "🏋️", color: "#ef4444", profileId: bob.id },
  });
  const nutritionCat = await prisma.category.create({
    data: { name: "Nutrition", icon: "🥗", color: "#10b981", profileId: bob.id },
  });

  console.log("  ✔ Categories created");

  // ── Alice's Habits ──────────────────────────────────────────────────────────
  const meditation = await prisma.habit.create({
    data: {
      name: "Meditation",
      description: "Morning mindfulness session",
      frequency: "daily",
      targetCount: 1,
      unit: "session",
      color: "#8b5cf6",
      icon: "🧘",
      categoryId: mindCat.id,
      profileId: alice.id,
    },
  });

  const reading = await prisma.habit.create({
    data: {
      name: "Reading",
      description: "Read 30 pages before bed",
      frequency: "daily",
      targetCount: 30,
      unit: "pages",
      color: "#f59e0b",
      icon: "📖",
      categoryId: learningCat.id,
      profileId: alice.id,
    },
  });

  const exercise = await prisma.habit.create({
    data: {
      name: "Exercise",
      description: "At least 30 min of physical activity",
      frequency: "custom",
      customDays: JSON.stringify([1, 2, 3, 4, 5]), // Mon–Fri
      targetCount: 1,
      unit: "session",
      color: "#22c55e",
      icon: "🏃",
      categoryId: healthCat.id,
      profileId: alice.id,
    },
  });

  const water = await prisma.habit.create({
    data: {
      name: "Drink Water",
      description: "8 glasses of water per day",
      frequency: "daily",
      targetCount: 8,
      unit: "glasses",
      color: "#06b6d4",
      icon: "💧",
      categoryId: healthCat.id,
      profileId: alice.id,
    },
  });

  const journaling = await prisma.habit.create({
    data: {
      name: "Journaling",
      description: "Write daily reflections",
      frequency: "daily",
      targetCount: 1,
      unit: "entry",
      color: "#ec4899",
      icon: "✍️",
      categoryId: mindCat.id,
      profileId: alice.id,
    },
  });

  // ── Bob's Habits ────────────────────────────────────────────────────────────
  const running = await prisma.habit.create({
    data: {
      name: "Morning Run",
      description: "5km run before work",
      frequency: "custom",
      customDays: JSON.stringify([1, 3, 5]), // Mon, Wed, Fri
      targetCount: 5,
      unit: "km",
      color: "#ef4444",
      icon: "🏃",
      categoryId: fitnessCat.id,
      profileId: bob.id,
    },
  });

  const proteinShake = await prisma.habit.create({
    data: {
      name: "Protein Shake",
      description: "Post-workout nutrition",
      frequency: "daily",
      targetCount: 1,
      unit: "shake",
      color: "#10b981",
      icon: "🥤",
      categoryId: nutritionCat.id,
      profileId: bob.id,
    },
  });

  console.log("  ✔ Habits created");

  // ── Habit Logs (last 90 days) ────────────────────────────────────────────────
  const today = new Date();

  // Helper: generate logs for a habit over N days with a given completion rate
  async function generateLogs(
    habitId: string,
    days: number,
    completionRate: number,
    targetCount: number
  ) {
    for (let i = days; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = isoDate(date);
      const completed = Math.random() < completionRate;
      const value = completed ? targetCount : Math.floor(Math.random() * targetCount);
      await prisma.habitLog.upsert({
        where: { habitId_date: { habitId, date: dateStr } },
        create: { habitId, date: dateStr, completed, value },
        update: { completed, value },
      });
    }
  }

  await generateLogs(meditation.id, 90, 0.85, 1);
  await generateLogs(reading.id, 90, 0.72, 30);
  await generateLogs(exercise.id, 90, 0.68, 1);
  await generateLogs(water.id, 90, 0.9, 8);
  await generateLogs(journaling.id, 90, 0.6, 1);
  await generateLogs(running.id, 60, 0.75, 5);
  await generateLogs(proteinShake.id, 60, 0.8, 1);

  console.log("  ✔ Habit logs generated (90 days)");

  // ── Streaks ─────────────────────────────────────────────────────────────────
  async function computeStreak(habitId: string) {
    const logs = await prisma.habitLog.findMany({
      where: { habitId, completed: true },
      orderBy: { date: "desc" },
    });

    if (logs.length === 0) {
      await prisma.streak.upsert({
        where: { habitId },
        create: { habitId, currentStreak: 0, longestStreak: 0 },
        update: { currentStreak: 0 },
      });
      return;
    }

    let current = 0;
    let longest = 0;
    let streak = 0;
    let prevDate: Date | null = null;

    const sortedAsc = [...logs].sort((a, b) => a.date.localeCompare(b.date));

    for (const log of sortedAsc) {
      const d = new Date(log.date);
      if (!prevDate) {
        streak = 1;
      } else {
        const diff =
          (d.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
          streak++;
        } else if (diff > 1) {
          streak = 1;
        }
      }
      if (streak > longest) longest = streak;
      prevDate = d;
    }

    // Check if streak is still active (last log = today or yesterday)
    const lastDate = new Date(sortedAsc[sortedAsc.length - 1].date);
    const diffToday =
      (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24);
    current = diffToday <= 1 ? streak : 0;

    await prisma.streak.upsert({
      where: { habitId },
      create: {
        habitId,
        currentStreak: current,
        longestStreak: longest,
        lastCompletedDate: sortedAsc[sortedAsc.length - 1].date,
      },
      update: {
        currentStreak: current,
        longestStreak: longest,
        lastCompletedDate: sortedAsc[sortedAsc.length - 1].date,
      },
    });
  }

  for (const habitId of [
    meditation.id,
    reading.id,
    exercise.id,
    water.id,
    journaling.id,
    running.id,
    proteinShake.id,
  ]) {
    await computeStreak(habitId);
  }

  console.log("  ✔ Streaks computed");

  // ── Goals ───────────────────────────────────────────────────────────────────
  await prisma.goal.createMany({
    data: [
      {
        habitId: meditation.id,
        profileId: alice.id,
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
        targetValue: 30,
        status: "active",
      },
      {
        habitId: reading.id,
        profileId: alice.id,
        targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // +60 days
        targetValue: 1800,
        status: "active",
      },
      {
        habitId: running.id,
        profileId: bob.id,
        targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // +45 days
        targetValue: 100,
        status: "active",
      },
    ],
  });

  console.log("  ✔ Goals created");
  console.log("\n✅ Seed complete!");
  console.log(`   Profiles: Alice (id: ${alice.id}), Bob (id: ${bob.id})`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
