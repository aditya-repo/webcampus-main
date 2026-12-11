import type { CollegeNavItemRecord } from "@/lib/api/college-navigation";
import type { FooterLinksInput } from "@/shared/validation/homepage-sections.validation";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { NavigationView } from "@/modules/colleges/navigation-view";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";

export default async function CollegeWebsiteNavigationPage() {
  const shell = await loadSignedInCollegeAdmin();
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  let navigation: { items: CollegeNavItemRecord[] };
  let footerLinks: FooterLinksInput | null = null;
  try {
    const [nav, sections] = await Promise.all([
      adminTenantJson<{ items: CollegeNavItemRecord[] }>(shell.tenant.id, "navigation"),
      adminTenantJson<{ footerLinks: FooterLinksInput | null }>(
        shell.tenant.id,
        "homepage-sections",
      ).catch(() => null),
    ]);
    navigation = nav;
    footerLinks = sections?.footerLinks ?? null;
  } catch {
    return <AdminUnavailable status="error" />;
  }

  return (
    <NavigationView
      college={shell.college}
      initialItems={navigation.items}
      initialFooterLinks={footerLinks}
    />
  );
}
