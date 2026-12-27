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
import {
  JobApplicationStatus,
  type Prisma,
} from "@/generated/prisma/client";
import type { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseStatus(value: unknown): JobApplicationStatus {
  const status = value ?? JobApplicationStatus.APPLIED;
  if (
    typeof status !== "string" ||
    !Object.values(JobApplicationStatus).includes(status as JobApplicationStatus)
  ) {
    throw new HttpError(400, "Application status is invalid.");
  }
  return status as JobApplicationStatus;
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

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthUser(request);
    const body = await readJson(request);
    const jobId = uuid(body.jobId, "Job ID");
    const status = parseStatus(body.status);
    let coverLetter: string | null | undefined;
    if (body.coverLetter === null) {
      coverLetter = null;
    } else if (body.coverLetter !== undefined) {
      if (typeof body.coverLetter !== "string" || body.coverLetter.length > 10000) {
        throw new HttpError(400, "Cover letter must be text under 10000 characters.");
      }
      coverLetter = body.coverLetter;
    }

    const application = await prisma.$transaction(async (transaction) => {
      await transaction.user.upsert({
        where: { id: user.id },
        create: profileData(user),
        update: {
          email: user.email.toLowerCase(),
          name: profileData(user).name,
        },
      });

      const job = await transaction.jobPosting.findFirst({
        where: { id: jobId, isActive: true },
        select: { id: true },
      });
      if (!job) throw new HttpError(404, "Active job posting was not found.");

      const updateData: Prisma.JobApplicationUpdateInput = {
        status,
        ...(coverLetter === undefined ? {} : { coverLetter }),
      };
      return transaction.jobApplication.upsert({
        where: { userId_jobId: { userId: user.id, jobId } },
        create: {
          userId: user.id,
          jobId,
          status,
          coverLetter: coverLetter ?? null,
        },
        update: updateData,
      });
    });

    return json({ application }, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
