import { OrgRole, Prisma } from "@/generated/prisma/client";
import { requireOrgMember } from "@/lib/tenant";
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
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ orgSlug: string }> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseCheckpoints(value: unknown): Prisma.InputJsonValue {
  if (!Array.isArray(value)) {
    throw new HttpError(400, "Checkpoint JSON must be an array.");
  }
  const validated: Prisma.InputJsonObject[] = [];
  for (const checkpoint of value) {
    const action = isRecord(checkpoint) ? checkpoint.action : undefined;
    if (
      !isRecord(checkpoint) ||
      typeof checkpoint.atSecond !== "number" ||
      !Number.isInteger(checkpoint.atSecond) ||
      checkpoint.atSecond < 0 ||
      checkpoint.atSecond > 86400 ||
      typeof action !== "string" ||
      !["PAUSE_AND_QUIZ", "SHOW_HINT", "END_CLIP"].includes(action) ||
      (checkpoint.itemId !== undefined &&
        (typeof checkpoint.itemId !== "string" || checkpoint.itemId.length > 100)) ||
      (checkpoint.text !== undefined &&
        (typeof checkpoint.text !== "string" || checkpoint.text.length > 2000))
    ) {
      throw new HttpError(400, "A checkpoint entry has invalid fields.");
    }
    const validatedCheckpoint: Prisma.InputJsonObject = {
      atSecond: checkpoint.atSecond,
      action,
      ...(typeof checkpoint.itemId === "string" ? { itemId: checkpoint.itemId } : {}),
      ...(typeof checkpoint.text === "string" ? { text: checkpoint.text } : {}),
    };
    validated.push(validatedCheckpoint);
  }
  return validated;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { orgSlug } = await params;
    const member = await requireOrgMember(request, orgSlug, [OrgRole.INSTRUCTOR]);
    const organizationId = member.organization.id;
    const [courses, lessons, events] = await Promise.all([
      prisma.course.findMany({
        where: { organizationId },
        orderBy: { updatedAt: "desc" },
        select: { id: true, title: true, slug: true, isPublished: true },
      }),
      prisma.lesson.findMany({
        where: { course: { organizationId } },
        orderBy: [{ courseId: "asc" }, { orderIndex: "asc" }],
        select: {
          id: true,
          courseId: true,
          title: true,
          slug: true,
          videoUrl: true,
          checkpointsJson: true,
          course: { select: { title: true, organizationId: true } },
        },
      }),
      prisma.activityEvent.groupBy({
        where: { organizationId, type: "VIDEO_CHECKPOINT" },
        by: ["videoTimestamp"],
        _count: { _all: true },
      }),
    ]);

    const heatmap = new Map<number, number>();
    for (const event of events) {
      if (event.videoTimestamp === null) continue;
      const binStart = Math.floor(event.videoTimestamp / 30) * 30;
      heatmap.set(
        binStart,
        (heatmap.get(binStart) ?? 0) + event._count._all
      );
    }

    return json(
      {
        organization: member.organization,
        courses,
        lessons,
        confusionHeatmap: [...heatmap]
          .sort(([left], [right]) => left - right)
          .map(([videoTimestamp, eventCount]) => ({ videoTimestamp, eventCount })),
      },
      200,
      request
    );
  } catch (error) {
    return errorResponse(error, request);
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const { orgSlug } = await params;
    const member = await requireOrgMember(request, orgSlug, [OrgRole.INSTRUCTOR]);
    const organizationId = member.organization.id;
    const body = await readJson(request);
    const action = requireString(body.action, "Action", 40);

    if (action === "create-course") {
      const course = await prisma.course.create({
        data: {
          organizationId,
          title: requireString(body.title, "Course title", 160),
          slug: requireString(body.slug, "Course slug", 120),
          description:
            body.description === undefined
              ? ""
              : requireString(body.description, "Course description", 10000),
          isPublished: false,
        },
      });
      return json({ course }, 201, request);
    }

    if (action === "save-lesson") {
      const courseId = uuid(body.courseId, "Course ID");
      const course = await prisma.course.findFirst({
        where: { id: courseId, organizationId },
        select: { id: true },
      });
      if (!course) throw new HttpError(404, "Organization course was not found.");

      const checkpointsSource = body.checkpointsJson ?? "[]";
      if (typeof checkpointsSource !== "string") {
        throw new HttpError(400, "Checkpoint JSON must be supplied as text.");
      }
      let checkpoints: unknown;
      try {
        checkpoints = JSON.parse(checkpointsSource);
      } catch {
        throw new HttpError(400, "Checkpoint JSON is invalid.");
      }
      const validatedCheckpoints = parseCheckpoints(checkpoints);
      if (
        body.description !== undefined &&
        (typeof body.description !== "string" || body.description.length > 10000)
      ) {
        throw new HttpError(400, "Lesson description must be text under 10000 characters.");
      }

      const lessonData = {
        courseId,
        title: requireString(body.title, "Lesson title", 160),
        slug: requireString(body.slug, "Lesson slug", 120),
        description: typeof body.description === "string" ? body.description : "",
        videoUrl: body.videoUrl ? requireString(body.videoUrl, "Video URL", 2000) : null,
        checkpointsJson: validatedCheckpoints,
      };
      const lessonId = body.lessonId === undefined ? undefined : uuid(body.lessonId, "Lesson ID");

      if (lessonId) {
        const existing = await prisma.lesson.findFirst({
          where: { id: lessonId, course: { organizationId } },
          select: { id: true },
        });
        if (!existing) throw new HttpError(404, "Organization lesson was not found.");
        const updated = await prisma.lesson.updateMany({
          where: { id: lessonId, course: { organizationId } },
          data: lessonData,
        });
        if (!updated.count) throw new HttpError(404, "Organization lesson was not found.");
        return json({ lessonId }, 200, request);
      }

      const lesson = await prisma.lesson.create({ data: lessonData });
      return json({ lesson }, 201, request);
    }

    throw new HttpError(400, "Instructor action is invalid.");
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
