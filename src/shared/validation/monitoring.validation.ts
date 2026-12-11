import { z } from "zod";

/** Web Vitals beacons from visitors' browsers; same schema as the control plane's copy. */
export const vitalsBeaconSchema = z.object({
  metrics: z
    .array(
      z.object({
        name: z.enum(["LCP", "INP", "CLS", "FCP", "TTFB"]),
        // CLS has no unit; the others are milliseconds. A minute caps outliers.
        value: z.number().min(0).max(60_000),
        rating: z.enum(["good", "needs-improvement", "poor"]),
        path: z.string().min(1).max(500),
      }),
    )
    .min(1)
    .max(10),
});
