import { errorResponse, json, optionsResponse } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const now = new Date();
    const [courses, posts, jobs, offers] = await Promise.all([
      prisma.track.findMany({
        where: { isActive: true },
        orderBy: [{ purchased: "desc" }, { createdAt: "desc" }],
        take: 6,
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          level: true,
          thumbnail: true,
          price: true,
          estimatedPrice: true,
          currency: true,
          ratings: true,
          purchased: true,
          tags: true,
        },
      }),
      prisma.blogPost.findMany({
        where: { isPublished: true, publishedAt: { lte: now } },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: 4,
        select: {
          slug: true,
          title: true,
          excerpt: true,
          coverUrl: true,
          category: true,
          publishedAt: true,
          author: { select: { name: true } },
        },
      }),
      prisma.jobPosting.findMany({
        where: { isActive: true },
        orderBy: { postedAt: "desc" },
        take: 4,
        select: {
          id: true,
          title: true,
          companyName: true,
          location: true,
          jobType: true,
          salaryRange: true,
          applicationUrl: true,
          postedAt: true,
        },
      }),
      prisma.offer.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          slug: true,
          title: true,
          description: true,
          discountTag: true,
          expiresAt: true,
        },
      }),
    ]);

    return json({
      courses: courses.map((course) => ({
        ...course,
        price: Number(course.price),
        estimatedPrice: Number(course.estimatedPrice),
      })),
      posts: posts.map((post) => ({
        ...post,
        publishedAt: post.publishedAt?.toISOString() ?? null,
        authorName: post.author.name,
      })),
      jobs: jobs.map((job) => ({
        ...job,
        postedAt: job.postedAt.toISOString(),
      })),
      offers: offers.map((offer) => ({
        ...offer,
        expiresAt: offer.expiresAt?.toISOString() ?? null,
      })),
    }, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
