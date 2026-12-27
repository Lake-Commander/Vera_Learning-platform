"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type PostCard = {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string;
  publishedAt: string | null;
  authorName: string;
};

export default function BlogPostList({ posts }: { posts: PostCard[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = useMemo(
    () => [...new Set(posts.map((post) => post.category))].sort(),
    [posts]
  );
  const visiblePosts = selectedCategory
    ? posts.filter((post) => post.category === selectedCategory)
    : posts;
  const groupedPosts = visiblePosts.reduce<Record<string, PostCard[]>>(
    (groups, post) => {
      (groups[post.category] ??= []).push(post);
      return groups;
    },
    {}
  );

  if (posts.length === 0) {
    return <p>New articles are on the way. Check back soon.</p>;
  }

  return (
    <section aria-label="Blog posts">
      <nav aria-label="Filter articles by category" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
        <button
          type="button"
          aria-pressed={selectedCategory === null}
          onClick={() => setSelectedCategory(null)}
        >
          All topics
        </button>
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            aria-pressed={selectedCategory === category}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      {Object.entries(groupedPosts).map(([category, categoryPosts]) => (
        <section key={category} aria-labelledby={`category-${category}`}>
          <h2 id={`category-${category}`}>{category}</h2>
          <div
            style={{
              display: "grid",
              gap: 20,
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              marginBottom: 36,
            }}
          >
            {categoryPosts.map((post) => (
              <article
                key={post.slug}
                style={{ border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden" }}
              >
                {post.coverUrl && (
                  <img
                    src={post.coverUrl}
                    alt=""
                    loading="lazy"
                    style={{ aspectRatio: "16 / 9", objectFit: "cover", width: "100%" }}
                  />
                )}
                <div style={{ padding: 20 }}>
                  <p>{post.category}</p>
                  <h3>
                    <Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
                  </h3>
                  <p>{post.excerpt}</p>
                  <p>
                    {post.authorName}
                    {post.publishedAt && (
                      <>
                        {" · "}
                        <time dateTime={post.publishedAt}>
                          {new Date(post.publishedAt).toLocaleDateString()}
                        </time>
                      </>
                    )}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
