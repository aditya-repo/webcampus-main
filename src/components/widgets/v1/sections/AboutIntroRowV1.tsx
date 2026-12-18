import type { ReactNode } from "react";

import { SkeletonImage } from "@/components/ui/skeleton-image";
import { AboutIitV1 } from "@/components/widgets/v1/about/AboutIitV1";
import { VisionMissionV1 } from "@/components/widgets/v1/vision-mission/VisionMissionV1";
import type { AboutIntroRowV1Data } from "@/data/v1/types";

type AboutIntroRowV1Props = {
  data: AboutIntroRowV1Data;
  /**
   * Replaces Vision & Mission (e.g. the portal login). The row then reads
   * aside, college image, About.
   */
  aside?: ReactNode;
};

export function AboutIntroRowV1({ data, aside }: AboutIntroRowV1Props) {
  return (
    <section
      id="about-iit-patna"
      className="bg-white py-10 sm:py-12"
      aria-label="About the institute"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:gap-10 lg:px-8">
        {aside ? (
          // Login first, then the college image (as tall as the login), then About.
          <>
            {aside}
            <CollegeImage data={data} className="lg:self-stretch" />
            <AboutIitV1 data={data.about} />
          </>
        ) : (
          <>
            <CollegeImage data={data} />
            <AboutIitV1 data={data.about} />
            <VisionMissionV1 data={data.visionMission} />
          </>
        )}
      </div>
    </section>
  );
}

function CollegeImage({ data, className = "" }: { data: AboutIntroRowV1Data; className?: string }) {
  return (
    <div
      className={`cw-media relative min-h-[200px] overflow-hidden rounded-lg sm:min-h-[240px] lg:min-h-[280px] ${className}`}
    >
      <SkeletonImage
        src={data.imageSrc}
        alt={data.imageAlt}
        fill
        className="object-cover object-center"
        sizes="(max-width: 1024px) 100vw, 33vw"
      />
    </div>
  );
}
