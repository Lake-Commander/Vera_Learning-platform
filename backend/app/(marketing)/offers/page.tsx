import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PromoCodeButton from "./promo-code-button";

export const revalidate = 3600;

function safeCtaUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? value : null;
  } catch {
    return null;
  }
}

export default async function OffersPage() {
  const now = new Date();
  const offers = await prisma.offer.findMany({
    where: {
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    orderBy: [{ expiresAt: "asc" }, { createdAt: "desc" }],
  });

  return (
    <main style={{ margin: "0 auto", maxWidth: 1080, padding: "48px 24px" }}>
      <header style={{ marginBottom: 32 }}>
        <p>Fanavera Prep</p>
        <h1>Offers</h1>
        <p>Explore current offers for your learning journey.</p>
      </header>
      {offers.length === 0 ? (
        <p>There are no active offers right now. Please check back soon.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gap: 20,
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          }}
        >
          {offers.map((offer) => {
            const ctaUrl = safeCtaUrl(offer.ctaUrl);
            const external = ctaUrl?.startsWith("http") ?? false;
            return (
              <article
                key={offer.id}
                style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 24 }}
              >
                {offer.discountTag && <p>{offer.discountTag}</p>}
                <h2>{offer.title}</h2>
                <p>{offer.description}</p>
                {offer.promoCode && (
                  <div style={{ alignItems: "center", display: "flex", gap: 12 }}>
                    <code>{offer.promoCode}</code>
                    <PromoCodeButton promoCode={offer.promoCode} />
                  </div>
                )}
                {offer.expiresAt && (
                  <p>
                    Available until{" "}
                    <time dateTime={offer.expiresAt.toISOString()}>
                      {offer.expiresAt.toLocaleDateString()}
                    </time>
                  </p>
                )}
                {ctaUrl ? (
                  external ? (
                    <a href={ctaUrl} rel="noreferrer" target="_blank">
                      View offer
                    </a>
                  ) : (
                    <Link href={ctaUrl}>View offer</Link>
                  )
                ) : (
                  <p role="status">This offer link is unavailable.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
