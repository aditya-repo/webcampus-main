"use client";

import type { LoginFormV1Data } from "@/data/v1/types";

type LoginFormV1Props = {
  data: LoginFormV1Data;
};

function SwapIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function UserBadgeIcon() {
  return (
    <svg className="h-6 w-6 text-[var(--college-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0" />
    </svg>
  );
}

const fieldInputClassName =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[var(--college-primary)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--college-primary)_20%,transparent)]";

export function LoginFormV1({ data }: LoginFormV1Props) {
  return (
    <section
      className="cw-card flex h-full flex-col rounded-lg border border-slate-200 bg-white p-5 text-slate-900 shadow-sm"
      aria-labelledby="login-form-v1-title"
      data-theme="light"
    >
      <div className="mb-4 flex items-start gap-3 border-b border-slate-100 pb-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100">
          <UserBadgeIcon />
        </span>
        <div>
          <h2
            id="login-form-v1-title"
            className="text-lg font-semibold text-[var(--college-primary)]"
          >
            {data.sectionTitle}
          </h2>
          <p className="text-sm text-slate-600">{data.subtitle}</p>
        </div>
      </div>

      <form
        className="flex flex-1 flex-col gap-3"
        action="#"
        method="post"
        onSubmit={(e) => e.preventDefault()}
      >
        <div>
          <label
            htmlFor="login-v1-userid"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {data.userIdLabel}
          </label>
          <input
            id="login-v1-userid"
            name="userId"
            type="text"
            autoComplete="username"
            placeholder={data.userIdPlaceholder}
            className={fieldInputClassName}
            aria-describedby="login-v1-userid-hint"
          />
          <p
            id="login-v1-userid-hint"
            className="mt-1 text-[13px] leading-snug text-slate-500"
          >
            {data.userIdHint}
          </p>
        </div>
        <div>
          <label
            htmlFor="login-v1-dob"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            {data.dateOfBirthLabel}
          </label>
          <input
            id="login-v1-dob"
            name="dateOfBirth"
            type="text"
            autoComplete="bday"
            placeholder={data.dateOfBirthPlaceholder}
            className={fieldInputClassName}
            aria-describedby="login-v1-dob-hint"
          />
          <p
            id="login-v1-dob-hint"
            className="mt-1 text-[13px] leading-snug text-slate-500"
          >
            {data.dateOfBirthHint}
          </p>
        </div>
        <button
          type="submit"
          className="cw-btn mt-1 flex w-full items-center justify-center gap-2 rounded-md bg-[var(--college-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--college-primary-hover)]"
        >
          {data.submitLabel}
        </button>
      </form>

      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
        <a
          href={data.usePasswordInsteadHref}
          className="inline-flex items-center gap-2 font-medium text-[var(--college-primary)] transition-colors hover:text-[var(--college-primary-hover)] hover:underline"
        >
          <SwapIcon />
          {data.usePasswordInsteadLabel}
        </a>
        <a
          href={data.instructionsHref}
          className="inline-flex items-center gap-2 font-medium text-[var(--college-primary)] transition-colors hover:text-[var(--college-primary-hover)] hover:underline"
        >
          <InfoIcon />
          {data.instructionsLabel}
        </a>
      </div>
    </section>
  );
}
