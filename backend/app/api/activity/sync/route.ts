import { requireAuthUser } from "@/lib/auth";
import {
  errorResponse,
  HttpError,
  json,
  optionsResponse,
  readJson,
  requireString,
  uuid,
} from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import type { ActivityEventType } from "@/generated/prisma/client";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const eventTypes = new Set<ActivityEventType>([
  "VIDEO_CHECKPOINT",
  "SIMULATION",
  "SCENARIO",
]);

type ActivityInput = {
  lessonId: string;
  organizationId: string | null;
  type: ActivityEventType;
  eventName: string;
  videoTimestamp: number | null;
  metadataJson: Prisma.InputJsonValue;
};

type ProgressInput = {
  lessonId: string;
  lastPositionSec: number;
  maxUnlockedSec: number;
  totalWatchedSec: number;
  completed: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function seconds(value: unknown, label: string): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > 86400
  ) {
    throw new HttpError(400, `${label} must be a whole number between 0 and 86400.`);
  }
  return value;
}

function parseProgress(value: unknown): ProgressInput {
  if (!isRecord(value)) {
    throw new HttpError(400, "Playback progress must be an object.");
  }
  if (typeof value.completed !== "boolean") {
    throw new HttpError(400, "Playback completion status is invalid.");
  }

  const progress = {
    lessonId: requireString(value.lessonId, "Progress lesson ID", 200),
    lastPositionSec: seconds(value.lastPositionSec, "Last position"),
    maxUnlockedSec: seconds(value.maxUnlockedSec, "Maximum unlocked position"),
    totalWatchedSec: seconds(value.totalWatchedSec, "Total watched time"),
    completed: value.completed,
  };
  if (progress.lastPositionSec > progress.maxUnlockedSec) {
    throw new HttpError(
      400,
      "Last position cannot exceed the maximum unlocked position."
    );
  }
  return progress;
}

function parseEvents(value: unknown): ActivityInput[] {
  if (!Array.isArray(value) || value.length > 100) {
    throw new HttpError(400, "Submit no more than 100 activity events.");
  }

  return value.map((entry) => {
    if (!isRecord(entry)) {
      throw new HttpError(400, "Each activity event must be an object.");
    }
    if (
      typeof entry.type !== "string" ||
      !eventTypes.has(entry.type as ActivityEventType)
    ) {
      throw new HttpError(400, "Activity event type is invalid.");
    }
    const timestamp = entry.videoTimestamp;
    if (
      timestamp !== undefined &&
      timestamp !== null &&
      (typeof timestamp !== "number" ||
        !Number.isFinite(timestamp) ||
        timestamp < 0 ||
        timestamp > 86400)
    ) {
      throw new HttpError(400, "Video timestamp is invalid.");
    }
    const metadata = entry.metadataJson ?? {};
    if (!isRecord(metadata)) {
      throw new HttpError(400, "Activity metadata must be a JSON object.");
    }

    return {
      lessonId: requireString(entry.lessonId, "Event lesson ID", 200),
      organizationId:
        entry.organizationId === undefined || entry.organizationId === null
          ? null
          : uuid(entry.organizationId, "Organization ID"),
      type: entry.type as ActivityEventType,
      eventName: requireString(entry.eventName, "Event name", 120),
      videoTimestamp: timestamp ?? null,
      metadataJson: metadata as Prisma.InputJsonValue,
    };
  });
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuthUser(request);
    const body = await readJson(request);
    const progress = parseProgress(body.progress);
    const events = parseEvents(body.events);
    if (events.some((event) => event.lessonId !== progress.lessonId)) {
      throw new HttpError(400, "All events must match the playback progress lesson.");
    }

    const name =
      authUser.user_metadata.name ??
      authUser.user_metadata.full_name ??
      authUser.email.split("@")[0];

    const saved = await prisma.$transaction(async (transaction) => {
      await transaction.user.upsert({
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

      const current = await transaction.mediaProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: authUser.id,
            lessonId: progress.lessonId,
          },
        },
      });
      const maxUnlockedSec = Math.max(
        progress.maxUnlockedSec,
        current?.maxUnlockedSec ?? 0,
        current?.lastPositionSec ?? 0
      );
      if (progress.lastPositionSec > maxUnlockedSec) {
        throw new HttpError(
          400,
          "Last position cannot exceed the maximum unlocked position."
        );
      }

      const mediaProgress = await transaction.mediaProgress.upsert({
        where: {
          userId_lessonId: {
            userId: authUser.id,
            lessonId: progress.lessonId,
          },
        },
        create: {
          userId: authUser.id,
          ...progress,
          maxUnlockedSec,
        },
        update: {
          lastPositionSec: progress.lastPositionSec,
          maxUnlockedSec,
          totalWatchedSec: Math.max(
            progress.totalWatchedSec,
            current?.totalWatchedSec ?? 0
          ),
          completed: progress.completed || (current?.completed ?? false),
        },
      });

      if (events.length > 0) {
        await transaction.activityEvent.createMany({
          data: events.map((event) => ({
            ...event,
            userId: authUser.id,
          })),
        });
      }

      return { mediaProgress, eventsSaved: events.length };
    });

    return json(saved, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
