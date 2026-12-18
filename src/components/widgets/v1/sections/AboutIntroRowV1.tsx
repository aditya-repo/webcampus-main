import { SkeletonImage } from "@/components/ui/skeleton-image";
import { AboutIitV1 } from "@/components/widgets/v1/about/AboutIitV1";
import { VisionMissionV1 } from "@/components/widgets/v1/vision-mission/VisionMissionV1";
import type { AboutIntroRowV1Data } from "@/data/v1/types";

type AboutIntroRowV1Props = {
  data: AboutIntroRowV1Data;
};

export function AboutIntroRowV1({ data }: AboutIntroRowV1Props) {
  return (
    <section
      id="about-iit-patna"
      className="bg-white py-10 sm:py-12"
      aria-label="About the institute"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-3 lg:gap-10 lg:px-8">
        <div className="relative min-h-[200px] overflow-hidden rounded-lg sm:min-h-[240px] lg:min-h-[280px]">
          <SkeletonImage
            src={data.imageSrc}
            alt={data.imageAlt}
            fill
            className="object-cover object-center"
            sizes="(max-width: 1024px) 100vw, 33vw"
          />
        </div>
        <AboutIitV1 data={data.about} />
        <VisionMissionV1 data={data.visionMission} />
      </div>
    </section>
  );
}
