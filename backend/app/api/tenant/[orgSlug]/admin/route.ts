import { OrgRole } from "@/generated/prisma/client";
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

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const { orgSlug } = await params;
    const member = await requireOrgMember(request, orgSlug, [
      OrgRole.ORG_OWNER,
      OrgRole.ORG_ADMIN,
    ]);
    const organizationId = member.organization.id;
    const [cohorts, courses, enrollments, seatsUsed, students] = await Promise.all([
      prisma.cohort.findMany({
        where: { organizationId },
        orderBy: { name: "asc" },
        select: { id: true, name: true, isActive: true },
      }),
      prisma.course.findMany({
        where: { organizationId },
        orderBy: { title: "asc" },
        select: { id: true, title: true, slug: true, isPublished: true },
      }),
      prisma.enrollment.findMany({
        where: { organizationId, cohortId: { not: null } },
        select: { userId: true, cohortId: true },
      }),
      prisma.membership.count({ where: { organizationId, isActive: true } }),
      prisma.membership.findMany({
        where: { organizationId, isActive: true, role: OrgRole.STUDENT },
        orderBy: { createdAt: "desc" },
        select: {
          userId: true,
          user: { select: { name: true, email: true } },
        },
      }),
    ]);
    const studentIds = [...new Set(enrollments.map((entry) => entry.userId))];
    const masteryRows = studentIds.length
      ? await prisma.userTopicMastery.findMany({
          where: {
            userId: { in: studentIds },
            topic: {
              subject: { track: { organizationId } },
            },
          },
          select: { userId: true, masteryScore: true },
        })
      : [];
    const summaries = cohorts.map((cohort) => {
      const cohortStudents = new Set(
        enrollments
          .filter((entry) => entry.cohortId === cohort.id)
          .map((entry) => entry.userId)
      );
      const scores = masteryRows
        .filter((row) => cohortStudents.has(row.userId))
        .map((row) => row.masteryScore);
      return {
        ...cohort,
        studentCount: cohortStudents.size,
        averageMastery:
          scores.length > 0
            ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
            : null,
      };
    });

    return json(
      {
        organization: member.organization,
        seatLimit: member.organization.seatLimit,
        seatsUsed,
        cohorts: summaries,
        courses,
        students: students.map(({ userId, user }) => ({
          id: userId,
          name: user.name,
          email: user.email,
        })),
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
    const member = await requireOrgMember(request, orgSlug, [
      OrgRole.ORG_OWNER,
      OrgRole.ORG_ADMIN,
    ]);
    const organizationId = member.organization.id;
    const body = await readJson(request);
    const action = requireString(body.action, "Action", 40);

    if (action === "create-cohort") {
      const cohort = await prisma.cohort.create({
        data: {
          organizationId,
          name: requireString(body.name, "Cohort name", 120),
        },
      });
      return json({ cohort }, 201, request);
    }

    if (action === "assign-course") {
      const courseId = uuid(body.courseId, "Course ID");
      const studentId = uuid(body.studentId, "Student ID");
      const cohortId = body.cohortId ? uuid(body.cohortId, "Cohort ID") : null;
      const course = await prisma.course.findFirst({
        where: { id: courseId, organizationId },
        select: { id: true },
      });
      if (!course) throw new HttpError(404, "Organization course was not found.");

      const studentMembership = await prisma.membership.findFirst({
        where: {
          organizationId,
          userId: studentId,
          role: OrgRole.STUDENT,
          isActive: true,
        },
        select: { id: true },
      });
      if (!studentMembership) {
        throw new HttpError(404, "Active organization student was not found.");
      }

      if (cohortId) {
        const cohort = await prisma.cohort.findFirst({
          where: { id: cohortId, organizationId, isActive: true },
          select: { id: true },
        });
        if (!cohort) throw new HttpError(404, "Active organization cohort was not found.");
      }

      const existing = await prisma.enrollment.findFirst({
        where: { organizationId, courseId, userId: studentId },
        select: { id: true },
      });
      if (existing) {
        await prisma.enrollment.updateMany({
          where: { id: existing.id, organizationId },
          data: { cohortId },
        });
      } else {
        await prisma.enrollment.create({
          data: {
            organizationId,
            courseId,
            userId: studentId,
            cohortId,
          },
        });
      }
      return json({ assigned: true }, 200, request);
    }

    if (action === "invite-csv") {
      const csv = requireString(body.csv, "CSV data", 100000);
      const emails = [
        ...new Set(
          csv
            .split(/\r?\n/)
            .flatMap((line) => line.split(","))
            .map((cell) => cell.trim().toLowerCase())
            .filter((cell) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(cell))
        ),
      ];
      return json(
        {
          organizationId,
          preparedEmails: emails,
          message:
            "CSV rows validated. Invitation delivery can be connected to your organization email workflow.",
        },
        200,
        request
      );
    }

    throw new HttpError(400, "Admin action is invalid.");
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
