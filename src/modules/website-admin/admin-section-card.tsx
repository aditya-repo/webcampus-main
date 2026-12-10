import type { ReactNode } from "react";

type AdminSectionCardProps = {
  title: string;
  description?: string;
  headerAside?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function AdminSectionCard({
  title,
  description,
  headerAside,
  className,
  children,
}: AdminSectionCardProps) {
  return (
    <section
      className={[
        "rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
          {description ? (
            <p className="mt-1 text-[12.5px] leading-relaxed text-slate-500">{description}</p>
          ) : null}
        </div>
        {headerAside ? <div className="shrink-0">{headerAside}</div> : null}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
