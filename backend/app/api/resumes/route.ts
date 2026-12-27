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
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function profileData(user: Awaited<ReturnType<typeof requireAuthUser>>) {
  const name =
    user.user_metadata.name ??
    user.user_metadata.full_name ??
    user.email.split("@")[0];
  return {
    id: user.id,
    email: user.email.toLowerCase(),
    name: String(name),
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuthUser(request);
    const resumes = await prisma.resume.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    });
    return json({ resumes }, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthUser(request);
    const body = await readJson(request);
    const title = requireString(body.title, "Resume title", 120);
    const templateSlug = requireString(body.templateSlug, "Template", 80);
    if (!isRecord(body.contentJson)) {
      throw new HttpError(400, "Resume content must be a structured JSON object.");
    }
    const contentJson = body.contentJson as Prisma.InputJsonValue;
    const resumeId = body.id === undefined ? undefined : uuid(body.id, "Resume ID");

    const resume = await prisma.$transaction(async (transaction) => {
      await transaction.user.upsert({
        where: { id: user.id },
        create: profileData(user),
        update: {
          email: user.email.toLowerCase(),
          name: profileData(user).name,
        },
      });

      if (resumeId) {
        const ownedResume = await transaction.resume.findFirst({
          where: { id: resumeId, userId: user.id },
          select: { id: true },
        });
        if (!ownedResume) throw new HttpError(404, "Resume was not found.");

        return transaction.resume.update({
          where: { id: resumeId },
          data: { title, templateSlug, contentJson, atsScore: null },
        });
      }

      return transaction.resume.create({
        data: {
          userId: user.id,
          title,
          templateSlug,
          contentJson,
        },
      });
    });

    return json({ resume }, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
