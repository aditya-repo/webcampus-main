import { UserRound } from "lucide-react";

import { SkeletonImage } from "@/components/ui/skeleton-image";
import type { LeaderV1, LeadershipV1Data } from "@/data/v1/types";
import { leaderBadgeClass } from "@/lib/leader-badge";

type LeadershipV1Props = {
  data: LeadershipV1Data;
};

/**
 * "Our College Leadership": a centred, wrapping row of portrait cards (two per
 * row on phones up to six on desktops) with each person's name and role badge.
 */
export function LeadershipV1({ data }: LeadershipV1Props) {
  if (data.items.length === 0) return null;

  return (
    <section className="bg-slate-50/70 py-10" aria-labelledby="leadership-v1-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="leadership-v1-title"
          className="cw-title font-serif text-2xl font-semibold text-[var(--college-primary)] sm:text-3xl"
        >
          {data.sectionTitle}
        </h2>

        <ul className="mt-6 flex flex-wrap justify-center gap-4 sm:gap-5">
          {data.items.map((leader, index) => (
            <li
              key={leader.id}
              className="w-[calc((100%-1rem)/2)] sm:w-[calc((100%-2*1.25rem)/3)] md:w-[calc((100%-3*1.25rem)/4)] lg:w-[calc((100%-5*1.25rem)/6)]"
            >
              <LeaderCard leader={leader} priority={index < 6} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function LeaderCard({ leader, priority }: { leader: LeaderV1; priority: boolean }) {
  return (
    <article className="cw-card flex h-full flex-col items-center rounded-xl border border-slate-200 bg-white p-2.5 text-center shadow-sm transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none sm:p-3">
      <div className="cw-media relative aspect-[4/5] w-full overflow-hidden rounded-lg border border-slate-200 bg-gradient-to-br from-slate-100 to-slate-200">
        {leader.photoUrl ? (
          <SkeletonImage
            src={leader.photoUrl}
            alt={`${leader.name}, ${leader.role}`}
            fill
            preload={priority}
            sizes="(min-width: 1024px) 190px, (min-width: 768px) 23vw, (min-width: 640px) 31vw, 46vw"
            className="object-cover object-top"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--college-primary)]/35">
            <UserRound className="h-14 w-14" strokeWidth={1.25} aria-hidden />
          </div>
        )}
      </div>
      <h3 className="mt-3 flex flex-1 items-center text-[15px] leading-snug font-semibold text-slate-900 sm:text-base">
        {leader.name}
      </h3>
      <p
        className={`mt-2.5 mb-1 max-w-full rounded-full px-3 py-1 text-xs leading-snug font-medium sm:text-[13px] ${leaderBadgeClass(leader.badgeColor)}`}
      >
        {leader.role}
      </p>
    </article>
  );
}
