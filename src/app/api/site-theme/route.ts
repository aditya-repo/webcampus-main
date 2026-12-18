import { tryLoadCollegeSite } from "@/lib/platform/v1/try-load-college-site";

/**
 * The college's name, logo and colours, for the error page: an error boundary
 * runs in the browser and cannot load the site on the server.
 */
export async function GET() {
  const site = await tryLoadCollegeSite();
  if (!site) return Response.json({ theme: null }, { headers: { "Cache-Control": "no-store" } });
  return Response.json(
    {
      theme: {
        collegeName: site.data.header.collegeNameEn,
        collegeNameHi: site.data.header.collegeNameHi,
        logoUrl: site.data.header.logoUrl ?? null,
        style: site.branding.style,
        fontStylesheetHref: site.branding.fontStylesheetHref,
        templateId: site.branding.templateId,
      },
    },
    { headers: { "Cache-Control": "private, max-age=300" } },
  );
}
