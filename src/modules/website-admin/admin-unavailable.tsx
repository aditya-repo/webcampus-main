type AdminUnavailableProps = {
  status: "unconfigured" | "missing" | "error" | "forbidden";
};

const COPY = {
  unconfigured: {
    title: "Website admin is not connected",
    message:
      "Set WEBCAMPUS_ADMIN_API_URL to the college platform API, then reload this page.",
  },
  missing: {
    title: "This college was not found",
    message: "The site slug or domain does not match a college on the platform.",
  },
  error: {
    title: "This section could not be loaded",
    message: "The college platform API did not return this data. Try again in a moment.",
  },
  forbidden: {
    title: "You don't have access to this section",
    message: "Ask a college Administrator if you need access.",
  },
} as const;

export function AdminUnavailable({ status }: AdminUnavailableProps) {
  const copy = COPY[status];
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <h1 className="text-[18px] font-semibold text-slate-900">{copy.title}</h1>
      <p className="mt-2 max-w-xl text-[13px] leading-6 text-slate-500">{copy.message}</p>
    </section>
  );
}
