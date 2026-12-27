import TenantInstructor from "./tenant-instructor";

export default async function OrganizationInstructorPage({
  params,
}: {
  params: Promise<{ orgSlug: string }>;
}) {
  const { orgSlug } = await params;
  return <TenantInstructor orgSlug={orgSlug} />;
}
