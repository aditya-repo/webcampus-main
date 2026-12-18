import { ErrorPageContent } from "@/components/errors/ErrorPageContent";
import { CollegeChrome } from "@/components/widgets/v1/CollegeChrome";
import { suggestedLinks, tryLoadCollegeSite } from "@/lib/platform/v1/try-load-college-site";

/**
 * 404 for the public site, inside the college's own header, menu and footer.
 * An address that belongs to no college gets the same page without them.
 */
export default async function NotFound() {
  const site = await tryLoadCollegeSite();
  const title = site ? `Page not found | ${site.data.header.collegeNameEn}` : "Page not found";

  return (
    <>
      <title>{title}</title>
      <meta name="robots" content="noindex" />
      {site ? (
        <CollegeChrome data={site.data} branding={site.branding} currentPath="">
          <ErrorPageContent kind="not-found" suggestions={suggestedLinks(site.data.navigation.items)} />
        </CollegeChrome>
      ) : (
        <main className="flex flex-1 items-center">
          <ErrorPageContent kind="not-found" showNotices={false} />
        </main>
      )}
    </>
  );
}
