import TenantAdmin from "./tenant-admin";

export default async function OrganizationAdminPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  return <TenantAdmin orgSlug={orgSlug} />;
}
