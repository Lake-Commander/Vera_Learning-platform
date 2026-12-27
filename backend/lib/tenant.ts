import { OrgRole } from "@/generated/prisma/client";
import { requireAuthUser, type AuthenticatedSupabaseUser } from "@/lib/auth";
import { HttpError, requireString, uuid } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import type { NextRequest } from "next/server";

type OrganizationSummary = {
  id: string;
  name: string;
  slug: string;
  seatLimit: number | null;
};

type MembershipSummary = {
  id: string;
  role: OrgRole;
};

export type OrgMemberContext = {
  user: AuthenticatedSupabaseUser;
  organization: OrganizationSummary;
  membership: MembershipSummary;
};

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function requireOrgMember(
  req: NextRequest,
  orgSlugOrId: string,
  allowedRoles: OrgRole[]
): Promise<OrgMemberContext> {
  const user = await requireAuthUser(req);
  const identifier = requireString(orgSlugOrId, "Organization", 200);
  const isId = uuidPattern.test(identifier);
  const normalizedId = isId ? uuid(identifier, "Organization ID") : null;
  const select = { id: true, name: true, slug: true, seatLimit: true };
  const organizationById = normalizedId
    ? await prisma.organization.findUnique({
        where: { id: normalizedId },
        select: { ...select, isActive: true },
      })
    : null;
  const organization =
    organizationById ??
    (await prisma.organization.findUnique({
      where: { slug: identifier },
      select: { ...select, isActive: true },
    }));
  if (!organization?.isActive) throw new HttpError(404, "Organization was not found.");

  const membership = await prisma.membership.findUnique({
    where: {
      organizationId_userId: {
        organizationId: organization.id,
        userId: user.id,
      },
    },
    select: { id: true, role: true, isActive: true },
  });
  if (
    !membership?.isActive ||
    !allowedRoles.includes(membership.role)
  ) {
    throw new HttpError(403, "You do not have access to this organization.");
  }

  return {
    user,
    organization: {
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      seatLimit: organization.seatLimit,
    },
    membership: { id: membership.id, role: membership.role },
  };
}

export async function requireLinkedStudent(
  req: NextRequest,
  orgSlugOrId: string,
  studentId: string
) {
  const context = await requireOrgMember(req, orgSlugOrId, [OrgRole.PARENT]);
  const validStudentId = uuid(studentId, "Student ID");
  const link = await prisma.parentStudentLink.findFirst({
    where: {
      organizationId: context.organization.id,
      parentId: context.user.id,
      studentId: validStudentId,
      student: {
        memberships: {
          some: {
            organizationId: context.organization.id,
            isActive: true,
            role: OrgRole.STUDENT,
          },
        },
      },
    },
    select: { id: true },
  });
  if (!link) {
    throw new HttpError(403, "You may only access students linked to your account.");
  }
  return { ...context, studentId: validStudentId };
}
