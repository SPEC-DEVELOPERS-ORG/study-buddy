import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role, AgeBand } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run seed");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminHash = await bcrypt.hash("Admin1234!", 12);
  const studentHash = await bcrypt.hash("Student1234!", 12);
  const parentHash = await bcrypt.hash("Parent1234!", 12);
  const childHash = await bcrypt.hash("1234", 12);

  await prisma.user.upsert({
    where: { email: "admin@studybuddy.local" },
    update: {},
    create: {
      name: "Platform Admin",
      email: "admin@studybuddy.local",
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "student@studybuddy.local" },
    update: {},
    create: {
      name: "Demo Student",
      email: "student@studybuddy.local",
      passwordHash: studentHash,
      role: Role.STUDENT,
    },
  });

  const parent = await prisma.user.upsert({
    where: { email: "parent@studybuddy.local" },
    update: {},
    create: {
      name: "Demo Parent",
      email: "parent@studybuddy.local",
      passwordHash: parentHash,
      role: Role.PARENT,
    },
  });

  const child = await prisma.user.upsert({
    where: { username: "little_learner" },
    update: {},
    create: {
      name: "Little Learner",
      username: "little_learner",
      passwordHash: childHash,
      role: Role.YOUNG_LEARNER,
      ageBand: AgeBand.AGE_5_7,
      guardianId: parent.id,
    },
  });

  await prisma.progress.upsert({
    where: { userId: child.id },
    update: {},
    create: {
      userId: child.id,
      points: 0,
      level: 1,
      streakDays: 0,
    },
  });

  const badges = [
    {
      code: "FIRST_LESSON",
      name: "First Lesson",
      description: "Completed your very first lesson!",
      icon: "🌟",
    },
    {
      code: "FIVE_LESSONS",
      name: "Five Lessons",
      description: "Completed 5 lessons!",
      icon: "🏆",
    },
    {
      code: "PERFECT_QUIZ",
      name: "Perfect Quiz",
      description: "Got every question right on a quiz!",
      icon: "🎯",
    },
    {
      code: "THREE_DAY_STREAK",
      name: "Three-Day Streak",
      description: "Learned 3 days in a row!",
      icon: "🔥",
    },
  ];

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { code: badge.code },
      update: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
      },
      create: badge,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
