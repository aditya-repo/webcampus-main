import type { CollegeSiteV1Data } from "@/data/v1/types";
import type { ResolvedBranding } from "@/lib/platform/v1/load-college-site";

import { CollegeSiteV1 } from "./CollegeSiteV1";

type CollegeSiteProps = {
  data: CollegeSiteV1Data;
  branding: ResolvedBranding;
};

/**
 * Picks the page shell from the control-plane template id.
 * Only Institutional Classic is implemented; any other id is rendered with it.
 */
export function CollegeSite({ data, branding }: CollegeSiteProps) {
  switch (branding.templateId) {
    case "classic":
      return <CollegeSiteV1 data={data} branding={branding} />;
    default:
      return <CollegeSiteV1 data={data} branding={branding} />;
  }
}
