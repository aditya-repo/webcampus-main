import type { VisionMissionIconV1, VisionMissionV1Data } from "@/data/v1/types";

type VisionMissionV1Props = {
  data: VisionMissionV1Data;
};

function ItemIcon({ icon }: { icon: VisionMissionIconV1 }) {
  const common = "h-5 w-5 text-slate-600";
  switch (icon) {
    case "vision":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      );
    case "mission":
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path strokeLinecap="round" d="M12 2v2M12 20v2M2 12h2M20 12h2" />
        </svg>
      );
    default:
      return (
        <svg className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      );
  }
}

export function VisionMissionV1({ data }: VisionMissionV1Props) {
  return (
    <div className="flex h-full flex-col justify-center lg:border-l lg:border-slate-200 lg:pl-8">
      <ul className="flex flex-col gap-6">
        {data.items.map((item) => (
          <li key={item.id} className="flex gap-4">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100"
              aria-hidden
            >
              <ItemIcon icon={item.icon} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[var(--college-primary)] sm:text-base">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
