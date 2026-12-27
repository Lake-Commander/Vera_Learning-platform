import { randomUUID } from "node:crypto";
import { HttpError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;

function utcDayStart(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}

export async function reserveAiQuota(userId: string, now = new Date()) {
  const dayStart = utcDayStart(now);
  const dayEnd = new Date(dayStart.getTime() + DAY_MS);
  const evaluationCount = await prisma.aiEvaluation.count({
    where: {
      userId,
      createdAt: { gte: dayStart, lt: dayEnd },
    },
  });
  if (evaluationCount >= 10) {
    throw new HttpError(429, "Daily AI grading limit reached.");
  }

  const reservation = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "AiDailyUsage" ("id", "userId", "day", "count")
    VALUES (
      ${randomUUID()}::uuid,
      ${userId}::uuid,
      ${dayStart}::date,
      ${evaluationCount + 1}
    )
    ON CONFLICT ("userId", "day")
    DO UPDATE SET
      "count" = GREATEST("AiDailyUsage"."count", ${evaluationCount}) + 1
    WHERE GREATEST("AiDailyUsage"."count", ${evaluationCount}) < 10
    RETURNING "count"
  `;
  if (reservation.length === 0) {
    throw new HttpError(429, "Daily AI grading limit reached.");
  }
  return dayStart;
}

export async function releaseAiQuota(userId: string, dayStart: Date) {
  await prisma.$executeRaw`
    UPDATE "AiDailyUsage"
    SET "count" = GREATEST("count" - 1, 0)
    WHERE "userId" = ${userId}::uuid AND "day" = ${dayStart}::date
  `;
}
