import { prisma } from "@/lib/prisma";
import BlogPostList from "./blog-post-list";

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: {
      isPublished: true,
      publishedAt: { lte: new Date() },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: { author: { select: { name: true } } },
  });

  return (
    <main style={{ margin: "0 auto", maxWidth: 1080, padding: "48px 24px" }}>
      <header style={{ marginBottom: 32 }}>
        <p>Fanavera Prep</p>
        <h1>Learning insights</h1>
        <p>Practical guidance to help you prepare with confidence.</p>
      </header>
      <BlogPostList
        posts={posts.map((post) => ({
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          coverUrl: post.coverUrl,
          category: post.category,
          publishedAt: post.publishedAt?.toISOString() ?? null,
          authorName: post.author.name,
        }))}
      />
    </main>
  );
}
