import { OrgRole } from "@/generated/prisma/client";
import { requireOrgMember } from "@/lib/tenant";
import { errorResponse, json, optionsResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ orgSlug: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { orgSlug } = await params;
    const member = await requireOrgMember(request, orgSlug, [OrgRole.PARENT]);
    const organizationId = member.organization.id;
    const links = await prisma.parentStudentLink.findMany({
      where: {
        organizationId,
        parentId: member.user.id,
        student: {
          memberships: {
            some: {
              organizationId,
              role: OrgRole.STUDENT,
              isActive: true,
            },
          },
        },
      },
      select: {
        studentId: true,
        student: { select: { id: true, name: true, email: true } },
      },
    });
    const studentIds = [...new Set(links.map((link) => link.studentId))];
    if (studentIds.length === 0) {
      return json({ students: [] }, 200, request);
    }

    const [progress, stats, quizCompletions] = await Promise.all([
      prisma.mediaProgress.findMany({
        where: {
          userId: { in: studentIds },
          lesson: { course: { organizationId } },
        },
        select: {
          userId: true,
          lessonId: true,
          lastPositionSec: true,
          totalWatchedSec: true,
          completed: true,
          lesson: {
            select: { title: true, course: { select: { title: true, organizationId: true } } },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.userStats.findMany({
        where: {
          userId: { in: studentIds },
          user: { enrollments: { some: { organizationId } } },
        },
        select: { userId: true, currentStreak: true, longestStreak: true },
      }),
      prisma.attemptEvent.groupBy({
        by: ["userId"],
        where: {
          userId: { in: studentIds },
          item: {
            topic: {
              subject: { track: { organizationId } },
            },
          },
        },
        _count: { _all: true },
      }),
    ]);
    const statsByUser = new Map(stats.map((row) => [row.userId, row]));
    const quizCounts = new Map(
      quizCompletions.map((row) => [row.userId, row._count._all])
    );
    const progressByUser = new Map<string, typeof progress>();
    for (const row of progress) {
      const current = progressByUser.get(row.userId) ?? [];
      current.push(row);
      progressByUser.set(row.userId, current);
    }

    return json(
      {
        students: links.map(({ student }) => ({
          id: student.id,
          name: student.name,
          email: student.email,
          currentStreak: statsByUser.get(student.id)?.currentStreak ?? 0,
          longestStreak: statsByUser.get(student.id)?.longestStreak ?? 0,
          quizCompletions: quizCounts.get(student.id) ?? 0,
          mediaProgress: progressByUser.get(student.id) ?? [],
        })),
      },
      200,
      request
    );
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
