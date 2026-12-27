import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

async function findPublishedPost(slug: string) {
  return prisma.blogPost.findFirst({
    where: {
      slug,
      isPublished: true,
      publishedAt: { lte: new Date() },
    },
    include: { author: { select: { name: true } } },
  });
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await findPublishedPost(slug);
  if (!post) {
    return {
      title: "Blog post not found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${encodeURIComponent(post.slug)}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name],
      images: post.coverUrl ? [post.coverUrl] : undefined,
    },
    twitter: {
      card: post.coverUrl ? "summary_large_image" : "summary",
      title: post.title,
      description: post.excerpt,
      images: post.coverUrl ? [post.coverUrl] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await findPublishedPost(slug);
  if (!post) notFound();

  return (
    <main style={{ margin: "0 auto", maxWidth: 760, padding: "48px 24px" }}>
      <Link href="/blog">← All articles</Link>
      <article>
        <header style={{ margin: "32px 0" }}>
          <p>{post.category}</p>
          <h1>{post.title}</h1>
          <p>{post.excerpt}</p>
          <p>
            By {post.author.name}
            {post.publishedAt && (
              <>
                {" · "}
                <time dateTime={post.publishedAt.toISOString()}>
                  {post.publishedAt.toLocaleDateString()}
                </time>
              </>
            )}
          </p>
          {post.coverUrl && (
            <img
              src={post.coverUrl}
              alt=""
              fetchPriority="high"
              style={{ borderRadius: 12, maxHeight: 480, objectFit: "cover", width: "100%" }}
            />
          )}
        </header>
        <div>
          <ReactMarkdown>{post.contentMd}</ReactMarkdown>
        </div>
      </article>

      <aside
        style={{
          background: "#f3f4f6",
          borderRadius: 12,
          marginTop: 48,
          padding: 24,
        }}
      >
        <h2>Ready to put your learning into practice?</h2>
        <p>Build your confidence with focused exam preparation.</p>
        <Link href="/prep">Explore Fanavera Prep</Link>
      </aside>
    </main>
  );
}
