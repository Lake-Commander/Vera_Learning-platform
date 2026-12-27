import TenantParent from "./tenant-parent";

export default async function OrganizationParentPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  return <TenantParent orgSlug={orgSlug} />;
}
