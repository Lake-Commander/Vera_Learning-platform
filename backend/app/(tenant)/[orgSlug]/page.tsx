import Link from "next/link";

export default async function TenantHome({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  return (
    <main style={{ margin: "0 auto", maxWidth: 720, padding: 40 }}>
      <p>Fanavera organization portal</p>
      <h1>{orgSlug}</h1>
      <p>Choose your workspace. Access is checked against your active organization membership.</p>
      <nav aria-label="Organization workspaces" style={{ display: "flex", gap: 16 }}>
        <Link href={`/${encodeURIComponent(orgSlug)}/admin`}>Admin</Link>
        <Link href={`/${encodeURIComponent(orgSlug)}/instructor`}>Instructor</Link>
        <Link href={`/${encodeURIComponent(orgSlug)}/parent`}>Parent</Link>
      </nav>
    </main>
  );
}
