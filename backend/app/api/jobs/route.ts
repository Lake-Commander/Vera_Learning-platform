import { errorResponse, json, optionsResponse, requireString } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function optionalQuery(value: string | null, label: string) {
  return value?.trim() ? requireString(value, label, 120) : undefined;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const location = optionalQuery(url.searchParams.get("location"), "Location");
    const jobType = optionalQuery(url.searchParams.get("jobType"), "Job type");
    const search = optionalQuery(url.searchParams.get("search"), "Search");
    const where: Prisma.JobPostingWhereInput = { isActive: true };

    if (location) where.location = { contains: location, mode: "insensitive" };
    if (jobType) where.jobType = { equals: jobType, mode: "insensitive" };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { companyName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const jobs = await prisma.jobPosting.findMany({
      where,
      orderBy: { postedAt: "desc" },
      take: 100,
      select: {
        id: true,
        title: true,
        companyName: true,
        location: true,
        jobType: true,
        description: true,
        requirementsJson: true,
        salaryRange: true,
        applicationUrl: true,
        postedAt: true,
      },
    });
    return json({ jobs }, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
