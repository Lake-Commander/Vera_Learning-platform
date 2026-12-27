import { createHash } from "node:crypto";
import { ItemType, Prisma, SessionMode } from "@/generated/prisma/client";
import { authenticatedUser, type AuthenticatedSupabaseUser } from "@/lib/auth";
import { releaseAiQuota, reserveAiQuota } from "@/lib/ai-quota";
import { HttpError, readJson, requireString, uuid } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export type AttemptEventInput = {
  itemId: string;
  topicId: string;
  isCorrect: boolean;
  selectedOption?: string | null;
  timeSpentMs: number;
  changedAnswerCount?: number;
  hintUsed?: boolean;
  sessionMode: SessionMode;
  createdAt?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function trapTag(explanations: Prisma.JsonValue, option: string | null) {
  if (!option || !isRecord(explanations)) return null;
  const perOption = isRecord(explanations.perOption)
    ? explanations.perOption
    : explanations.options;
  if (!isRecord(perOption)) return null;
  const explanation = perOption[option];
  return isRecord(explanation) && typeof explanation.trapTag === "string"
    ? explanation.trapTag
    : null;
}

function nextReviewDate(correctStreak: number, lastCorrect: boolean, now: Date) {
  const days = lastCorrect ? (correctStreak >= 3 ? 14 : 3) : 1;
  return new Date(now.getTime() + days * DAY_MS);
}

function dateOnly(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
}

function choose<T>(items: T[], count: number, used: Set<string>, id: (item: T) => string) {
  const available = items.filter((item) => !used.has(id(item)));
  const chosen = available.slice(0, count);
  chosen.forEach((item) => used.add(id(item)));
  return chosen;
}

export async function getBurst(request: Request, userId: string) {
  const url = new URL(request.url);
  const trackId = url.searchParams.get("trackId");
  const mode = url.searchParams.get("mode") ?? "daily5";
  const requestedType = url.searchParams.get("type");
  if (!["daily5", "lightning", "boss"].includes(mode)) {
    throw new HttpError(400, "Session mode is invalid.");
  }
  if (
    requestedType !== null &&
    !Object.values(ItemType).some((itemType) => itemType === requestedType)
  ) {
    throw new HttpError(400, "Item type is invalid.");
  }
  const itemTypeFilter: Prisma.ItemWhereInput =
    requestedType === null ? {} : { type: requestedType as ItemType };

  const now = new Date();
  const requestedTrackId = trackId ? uuid(trackId, "Track ID") : null;
  const [freeTracks, passes] = await Promise.all([
    prisma.track.findMany({
      where: { price: { lte: 0 } },
      select: { id: true },
    }),
    prisma.subscription.findMany({
      where: {
        userId,
        hasActivePass: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      select: { trackId: true },
    }),
  ]);
  const accessibleTrackIds = [
    ...new Set([...freeTracks.map(({ id }) => id), ...passes.map(({ trackId }) => trackId)]),
  ];
  if (requestedTrackId && !accessibleTrackIds.includes(requestedTrackId)) {
    throw new HttpError(403, "An active track pass is required.");
  }
  const permittedTrackIds = requestedTrackId ? [requestedTrackId] : accessibleTrackIds;
  if (!permittedTrackIds.length) return { mode, items: [] };
  const topicFilter = {
    subject: { trackId: { in: permittedTrackIds } },
  };
  const mastery = await prisma.userTopicMastery.findMany({
    where: { userId, topic: topicFilter },
    include: { topic: true },
    orderBy: [{ masteryScore: "asc" }, { nextReviewAt: "asc" }],
  });
  const weakOrDue = mastery.filter(
    (row) => row.masteryScore < 60 || row.nextReviewAt <= now
  );
  const weakTopicIds = weakOrDue.slice(0, 10).map((row) => row.topicId);

  const [weakItems, mediumItems, confidentItems, fallbackItems] = await Promise.all([
    prisma.item.findMany({
      where: {
        ...itemTypeFilter,
        topicId: { in: weakTopicIds },
        topic: topicFilter,
      },
      include: { topic: { include: { subject: { include: { track: true } } } } },
      orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }],
      take: 30,
    }),
    prisma.item.findMany({
      where: { ...itemTypeFilter, difficulty: 3, topic: topicFilter },
      include: { topic: { include: { subject: { include: { track: true } } } } },
      orderBy: { createdAt: "asc" },
      take: 20,
    }),
    prisma.item.findMany({
      where: {
        ...itemTypeFilter,
        difficulty: { in: [1, 2] },
        topic: topicFilter,
      },
      include: { topic: { include: { subject: { include: { track: true } } } } },
      orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }],
      take: 20,
    }),
    prisma.item.findMany({
      where: { ...itemTypeFilter, topic: topicFilter },
      include: { topic: { include: { subject: { include: { track: true } } } } },
      orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }],
      take: 30,
    }),
  ]);
  const ids = new Set<string>();
  const selected = [
    ...choose(weakItems, 3, ids, (item) => item.id),
    ...choose(mediumItems, 1, ids, (item) => item.id),
    ...choose(confidentItems, 1, ids, (item) => item.id),
  ];
  if (selected.length < 5) {
    selected.push(...choose(fallbackItems, 5 - selected.length, ids, (item) => item.id));
  }

  return {
    mode,
    items: selected.map((item) => ({
      id: item.id,
      topicId: item.topicId,
      type: item.type,
      prompt: item.prompt,
      optionsJson: item.optionsJson,
      correctOption: item.correctOption,
      difficulty: item.difficulty,
      estimatedSeconds: item.estimatedSeconds,
      explanationsJson: item.explanationsJson,
      topic: item.topic.name,
      subject: item.topic.subject.name,
      track: item.topic.subject.track.name,
    })),
  };
}

function parseAttempt(value: unknown): AttemptEventInput {
  if (!isRecord(value)) throw new HttpError(400, "Each attempt must be an object.");
  if (typeof value.isCorrect !== "boolean") {
    throw new HttpError(400, "Attempt correctness is invalid.");
  }
  const timeSpentMs = value.timeSpentMs;
  const changedAnswerCount = value.changedAnswerCount ?? 0;
  if (
    typeof timeSpentMs !== "number" ||
    !Number.isSafeInteger(timeSpentMs) ||
    timeSpentMs < 0 ||
    timeSpentMs > 3600000
  ) {
    throw new HttpError(400, "Attempt time is invalid.");
  }
  if (
    typeof changedAnswerCount !== "number" ||
    !Number.isSafeInteger(changedAnswerCount) ||
    changedAnswerCount < 0 ||
    changedAnswerCount > 100
  ) {
    throw new HttpError(400, "Changed answer count is invalid.");
  }
  const createdAt = value.createdAt === undefined ? undefined : new Date(String(value.createdAt));
  if (
    createdAt &&
    (Number.isNaN(createdAt.getTime()) || createdAt.getTime() > Date.now() + 300000)
  ) {
    throw new HttpError(400, "Attempt date is invalid.");
  }
  if (value.hintUsed !== undefined && typeof value.hintUsed !== "boolean") {
    throw new HttpError(400, "Hint usage flag is invalid.");
  }
  const rawSessionMode = requireString(value.sessionMode, "Session mode", 40)
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  const sessionModeAliases: Record<string, SessionMode> = {
    DAILY5: SessionMode.DAILY_5,
    LIGHTNING: SessionMode.LIGHTNING_60S,
    BOSS: SessionMode.BOSS_BATTLE,
  };
  const normalizedSessionMode = sessionModeAliases[rawSessionMode] ?? rawSessionMode;
  const sessionMode = Object.values(SessionMode).find(
    (mode) => mode === normalizedSessionMode
  );
  if (!sessionMode) throw new HttpError(400, "Session mode is invalid.");
  return {
    itemId: uuid(value.itemId, "Item ID"),
    topicId: uuid(value.topicId, "Topic ID"),
    isCorrect: value.isCorrect,
    selectedOption:
      value.selectedOption == null
        ? null
        : requireString(value.selectedOption, "Selected option", 200),
    timeSpentMs,
    changedAnswerCount,
    hintUsed: value.hintUsed === true,
    sessionMode,
    createdAt: createdAt?.toISOString(),
  };
}

export async function syncEvents(
  request: Request,
  authUser: AuthenticatedSupabaseUser
) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    throw new HttpError(400, "Request body must contain valid JSON.");
  }
  const submittedEvents = Array.isArray(payload)
    ? payload
    : isRecord(payload)
      ? payload.events
      : undefined;
  if (
    !Array.isArray(submittedEvents) ||
    submittedEvents.length < 1 ||
    submittedEvents.length > 100
  ) {
    throw new HttpError(400, "Submit between 1 and 100 attempt events.");
  }
  const events = submittedEvents.map(parseAttempt).sort(
    (left, right) =>
      new Date(left.createdAt ?? 0).getTime() -
      new Date(right.createdAt ?? 0).getTime()
  );
  const itemIds = [...new Set(events.map((event) => event.itemId))];
  const items = await prisma.item.findMany({
    where: { id: { in: itemIds } },
    select: {
      id: true,
      topicId: true,
      type: true,
      correctOption: true,
      explanationsJson: true,
      topic: { select: { subject: { select: { trackId: true, track: { select: { price: true } } } } } },
    },
  });
  const itemById = new Map(items.map((item) => [item.id, item]));
  if (
    events.some(
      (event) => !itemById.has(event.itemId) || itemById.get(event.itemId)?.topicId !== event.topicId
    )
  ) {
    throw new HttpError(400, "An item does not belong to the supplied topic.");
  }
  const trackIds = [...new Set(items.map((item) => item.topic.subject.trackId))];
  const passRows = await prisma.subscription.findMany({
    where: {
      userId: authUser.id,
      trackId: { in: trackIds },
      hasActivePass: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    select: { trackId: true },
  });
  const passes = new Set(passRows.map((entry) => entry.trackId));
  if (
    items.some(
      (item) =>
        Number(item.topic.subject.track.price) > 0 &&
        !passes.has(item.topic.subject.trackId)
    )
  ) {
    throw new HttpError(403, "An active track pass is required to sync these attempts.");
  }
  const normalized = events.map((event) => {
    const item = itemById.get(event.itemId)!;
    return {
      ...event,
      isCorrect:
        item.type === ItemType.MCQ
          ? item.correctOption !== null &&
            event.selectedOption === item.correctOption
          : event.isCorrect,
    };
  });

  const result = await prisma.$transaction(async (tx) => {
    const name =
      authUser.user_metadata.name ??
      authUser.user_metadata.full_name ??
      authUser.email.split("@")[0];
    await tx.user.upsert({
      where: { id: authUser.id },
      create: {
        id: authUser.id,
        email: authUser.email.toLowerCase(),
        name: String(name),
      },
      update: {
        email: authUser.email.toLowerCase(),
        name: String(name),
      },
    });

    await tx.attemptEvent.createMany({
      data: normalized.map((event) => ({
        userId: authUser.id,
        itemId: event.itemId,
        topicId: event.topicId,
        isCorrect: event.isCorrect,
        selectedOption: event.selectedOption,
        timeSpentMs: event.timeSpentMs,
        changedAnswerCount: event.changedAnswerCount ?? 0,
        hintUsed: event.hintUsed ?? false,
        sessionMode: event.sessionMode,
        createdAt: event.createdAt ? new Date(event.createdAt) : new Date(),
      })),
    });

    const grouped = new Map<string, typeof normalized>();
    for (const event of normalized) {
      const current = grouped.get(event.topicId) ?? [];
      current.push(event);
      grouped.set(event.topicId, current);
    }

    for (const [topicId, topicEvents] of grouped) {
      const previous = await tx.userTopicMastery.findUnique({
        where: { userId_topicId: { userId: authUser.id, topicId } },
      });
      const correctCount = topicEvents.filter((event) => event.isCorrect).length;
      const totalCount = previous?.attemptCount ?? 0;
      const allAttempts = totalCount + topicEvents.length;
      const allCorrect = (previous?.correctCount ?? 0) + correctCount;
      let correctStreak = previous?.correctStreak ?? 0;
      for (const event of topicEvents) {
        correctStreak = event.isCorrect ? correctStreak + 1 : 0;
      }
      const timeTotal =
        (previous?.avgTimeMs ?? 0) * totalCount +
        topicEvents.reduce((sum, event) => sum + event.timeSpentMs, 0);
      const trapCounts = new Map<string, number>();
      for (const event of topicEvents) {
        if (event.isCorrect) continue;
        const tag = trapTag(
          itemById.get(event.itemId)!.explanationsJson,
          event.selectedOption ?? null
        );
        if (tag) trapCounts.set(tag, (trapCounts.get(tag) ?? 0) + 1);
      }
      const commonTrapTag =
        [...trapCounts].sort((left, right) => right[1] - left[1])[0]?.[0] ??
        previous?.commonTrapTag ??
        null;
      const latest = topicEvents[topicEvents.length - 1];
      const reviewDate = nextReviewDate(
        correctStreak,
        latest.isCorrect,
        new Date(latest.createdAt ?? Date.now())
      );
      await tx.userTopicMastery.upsert({
        where: { userId_topicId: { userId: authUser.id, topicId } },
        create: {
          userId: authUser.id,
          topicId,
          masteryScore: (allCorrect / allAttempts) * 100,
          avgTimeMs: timeTotal / allAttempts,
          correctStreak,
          attemptCount: allAttempts,
          correctCount: allCorrect,
          nextReviewAt: reviewDate,
          commonTrapTag,
        },
        update: {
          masteryScore: (allCorrect / allAttempts) * 100,
          avgTimeMs: timeTotal / allAttempts,
          correctStreak,
          attemptCount: allAttempts,
          correctCount: allCorrect,
          nextReviewAt: reviewDate,
          commonTrapTag,
        },
      });
    }

    const stats = await tx.userStats.findUnique({ where: { userId: authUser.id } });
    const lastDate = stats?.lastActiveDate ? dateOnly(stats.lastActiveDate) : null;
    const latestEvent = normalized[normalized.length - 1];
    const activityDate = dateOnly(
      new Date(latestEvent.createdAt ?? Date.now())
    );
    const dayGap = lastDate
      ? Math.round((activityDate.getTime() - lastDate.getTime()) / DAY_MS)
      : null;
    const currentStreak =
      !stats || dayGap === null
        ? 1
        : dayGap <= 0
          ? stats.currentStreak
          : dayGap === 1
            ? stats.currentStreak + 1
            : 1;
    const lastActiveDate =
      lastDate && lastDate > activityDate ? lastDate : activityDate;
    const xp = normalized.reduce(
      (sum, event) => sum + (event.isCorrect ? 10 : 1),
      0
    );
    const updatedStats = await tx.userStats.upsert({
      where: { userId: authUser.id },
      create: {
        userId: authUser.id,
        xp,
        currentStreak,
        longestStreak: currentStreak,
        lastActiveDate,
      },
      update: {
        xp: { increment: xp },
        currentStreak,
        longestStreak: Math.max(stats?.longestStreak ?? 0, currentStreak),
        lastActiveDate,
      },
    });
    return { accepted: normalized.length, stats: updatedStats };
  });
  return result;
}

function normalizeAnswerText(answerText: string) {
  return answerText.normalize("NFKC").trim().replace(/\s+/g, " ");
}

function answerHash(answerText: string) {
  return createHash("sha256").update(answerText).digest("hex");
}

export async function gradeOpenAnswer(request: Request) {
  const user = await authenticatedUser(request);
  const body = await readJson(request);
  const itemId = uuid(body.itemId, "Item ID");
  const submittedAnswer = requireString(body.answerText, "Answer", 20000);
  const answerText = normalizeAnswerText(submittedAnswer);
  if (answerText.length < 5) throw new HttpError(400, "Answer is too short to grade.");

  const hashedAnswer = answerHash(answerText);
  const evaluationWhere = {
    userId_itemId_answerHash: {
      userId: user.id,
      itemId,
      answerHash: hashedAnswer,
    },
  };
  const cached = await prisma.aiEvaluation.findUnique({ where: evaluationWhere });
  if (cached) {
    return {
      score: cached.score,
      rubricJson: cached.rubricJson,
      feedback: cached.feedback,
      cached: true,
    };
  }

  const item = await prisma.item.findUnique({
    where: { id: itemId },
    include: { topic: { include: { subject: { include: { track: true } } } } },
  });
  if (
    !item ||
    (item.type !== ItemType.ESSAY &&
      item.type !== ItemType.SHORT_TEXT &&
      item.type !== ItemType.INTERVIEW)
  ) {
    throw new HttpError(
      400,
      "Only essay, short-text, and interview items can use AI grading."
    );
  }

  const now = new Date();
  const pass = await prisma.subscription.findFirst({
    where: {
      userId: user.id,
      trackId: item.topic.subject.trackId,
      hasActivePass: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
  });
  if (!pass && user.role === "STUDENT") {
    throw new HttpError(403, "A paid subscription is required for AI grading.");
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new HttpError(503, "OpenRouter AI grading is not configured on the server.");
  }

  const dayStart = await reserveAiQuota(user.id, now);

  let keepReservation = false;
  const gradingInstructions =
    item.type === ItemType.INTERVIEW
      ? 'Evaluate the answer with the STAR method (Situation, Task, Action, Result). Return only JSON with numeric "score" from 0 to 100, object "rubricJson" containing a score and specific feedback for each STAR section, and concise string "feedback" with the most important next step.'
      : 'Grade the answer against the prompt. Return only JSON with numeric "score" from 0 to 100, object "rubricJson" containing criteria and scores, and concise string "feedback".';
  try {
    let response: Response;
    try {
      response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openrouter/auto",
          cost_tier: "low",
          provider: { sort: "price" },
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: gradingInstructions,
            },
            {
              role: "user",
              content: JSON.stringify({ prompt: item.prompt, answer: answerText }),
            },
          ],
        }),
        cache: "no-store",
      });
    } catch (error) {
      console.error("Could not reach OpenRouter:", error);
      throw new HttpError(502, "AI grading service could not be reached.");
    }

    const providerResult = (await response.json().catch(() => null)) as
      | { choices?: Array<{ message?: { content?: string } }> }
      | null;
    if (!response.ok) {
      console.error("OpenRouter returned status", response.status);
      throw new HttpError(502, "AI grading service could not grade this answer.");
    }
    let grade: { score?: unknown; rubricJson?: unknown; feedback?: unknown };
    try {
      grade = JSON.parse(providerResult?.choices?.[0]?.message?.content ?? "");
    } catch {
      throw new HttpError(502, "AI grading service returned invalid rubric JSON.");
    }
    if (
      typeof grade.score !== "number" ||
      !Number.isFinite(grade.score) ||
      grade.score < 0 ||
      grade.score > 100 ||
      !isRecord(grade.rubricJson) ||
      typeof grade.feedback !== "string"
    ) {
      throw new HttpError(502, "AI grading service returned an invalid rubric.");
    }

    try {
      const saved = await prisma.aiEvaluation.create({
        data: {
          userId: user.id,
          itemId,
          answerText,
          answerHash: hashedAnswer,
          score: grade.score,
          rubricJson: grade.rubricJson as Prisma.InputJsonValue,
          feedback: grade.feedback,
        },
      });
      keepReservation = true;
      return {
        score: saved.score,
        rubricJson: saved.rubricJson,
        feedback: saved.feedback,
        cached: false,
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const concurrentCache = await prisma.aiEvaluation.findUnique({
          where: evaluationWhere,
        });
        if (concurrentCache) {
          keepReservation = true;
          await releaseAiQuota(user.id, dayStart);
          return {
            score: concurrentCache.score,
            rubricJson: concurrentCache.rubricJson,
            feedback: concurrentCache.feedback,
            cached: true,
          };
        }
      }
      throw error;
    }
  } catch (error) {
    if (!keepReservation) {
      await releaseAiQuota(user.id, dayStart);
    }
    throw error;
  }
}
