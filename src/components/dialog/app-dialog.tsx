"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/cn";

type ConfirmRequest = {
  kind: "confirm";
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  tone: "default" | "danger";
  resolve: (value: boolean) => void;
};

type PromptRequest = {
  kind: "prompt";
  title: string;
  message?: string;
  label: string;
  defaultValue: string;
  placeholder?: string;
  confirmLabel: string;
  cancelLabel: string;
  resolve: (value: string | null) => void;
};

type AlertRequest = {
  kind: "alert";
  title: string;
  message: string;
  confirmLabel: string;
  resolve: () => void;
};

type DialogRequest = ConfirmRequest | PromptRequest | AlertRequest;

type AppDialogValue = {
  confirm: (options: {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    tone?: "default" | "danger";
  }) => Promise<boolean>;
  prompt: (options: {
    title: string;
    message?: string;
    label: string;
    defaultValue?: string;
    placeholder?: string;
    confirmLabel?: string;
    cancelLabel?: string;
  }) => Promise<string | null>;
  alert: (options: { title: string; message: string; confirmLabel?: string }) => Promise<void>;
};

const AppDialogContext = createContext<AppDialogValue | null>(null);

function cancelRequest(request: DialogRequest) {
  if (request.kind === "confirm") request.resolve(false);
  else if (request.kind === "prompt") request.resolve(null);
  else request.resolve();
}

export function AppDialogProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const requestRef = useRef<DialogRequest | null>(null);

  const replaceRequest = useCallback((next: DialogRequest | null) => {
    requestRef.current = next;
    setRequest(next);
  }, []);

  const open = useCallback(
    (next: DialogRequest) => {
      const current = requestRef.current;
      if (current) cancelRequest(current);
      replaceRequest(next);
    },
    [replaceRequest],
  );

  const confirm = useCallback<AppDialogValue["confirm"]>(
    (options) =>
      new Promise((resolve) => {
        open({
          kind: "confirm",
          title: options.title,
          message: options.message,
          confirmLabel: options.confirmLabel ?? "Confirm",
          cancelLabel: options.cancelLabel ?? "Cancel",
          tone: options.tone ?? "default",
          resolve,
        });
      }),
    [open],
  );

  const prompt = useCallback<AppDialogValue["prompt"]>(
    (options) =>
      new Promise((resolve) => {
        open({
          kind: "prompt",
          title: options.title,
          message: options.message,
          label: options.label,
          defaultValue: options.defaultValue ?? "",
          placeholder: options.placeholder,
          confirmLabel: options.confirmLabel ?? "Save",
          cancelLabel: options.cancelLabel ?? "Cancel",
          resolve,
        });
      }),
    [open],
  );

  const alert = useCallback<AppDialogValue["alert"]>(
    (options) =>
      new Promise((resolve) => {
        open({
          kind: "alert",
          title: options.title,
          message: options.message,
          confirmLabel: options.confirmLabel ?? "OK",
          resolve,
        });
      }),
    [open],
  );

  const dismiss = useCallback(() => {
    const current = requestRef.current;
    if (!current) return;
    replaceRequest(null);
    cancelRequest(current);
  }, [replaceRequest]);

  const accept = useCallback(
    (value?: string) => {
      const current = requestRef.current;
      if (!current) return;
      replaceRequest(null);
      if (current.kind === "confirm") current.resolve(true);
      else if (current.kind === "prompt") current.resolve(value ?? "");
      else current.resolve();
    },
    [replaceRequest],
  );

  const value = useMemo(() => ({ confirm, prompt, alert }), [confirm, prompt, alert]);

  return (
    <AppDialogContext.Provider value={value}>
      {children}
      <DialogSurface request={request} onDismiss={dismiss} onAccept={accept} />
    </AppDialogContext.Provider>
  );
}

export function useAppDialog() {
  const context = useContext(AppDialogContext);
  if (!context) {
    throw new Error("useAppDialog must be used within AppDialogProvider");
  }
  return context;
}

function DialogSurface({
  request,
  onDismiss,
  onAccept,
}: {
  request: DialogRequest | null;
  onDismiss: () => void;
  onAccept: (value?: string) => void;
}) {
  const titleId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (request?.kind === "prompt") setDraft(request.defaultValue);
  }, [request]);

  useEffect(() => {
    if (!request) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onDismiss();
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [request, onDismiss]);

  if (!request || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-slate-900/40"
        onClick={onDismiss}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[131] w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="px-5 pt-5 pb-2">
          <h2 id={titleId} className="text-[16px] font-semibold text-slate-900">
            {request.title}
          </h2>
          {"message" in request && request.message && (
            <p className="mt-1.5 text-[13px] leading-5 text-slate-600">{request.message}</p>
          )}
        </div>
        <form
          className="px-5 pt-2 pb-5"
          onSubmit={(event) => {
            event.preventDefault();
            onAccept(request.kind === "prompt" ? draft : undefined);
          }}
        >
          {request.kind === "prompt" && (
            <label htmlFor={inputId} className="mb-4 block">
              <span className="text-[12px] font-medium text-slate-700">{request.label}</span>
              <input
                ref={inputRef}
                id={inputId}
                value={draft}
                placeholder={request.placeholder}
                onChange={(event) => setDraft(event.target.value)}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-[13px] text-slate-800 outline-none focus:border-slate-400"
              />
            </label>
          )}
          <div className="flex justify-end gap-2">
            {request.kind !== "alert" && (
              <button
                type="button"
                onClick={onDismiss}
                className="h-9 rounded-lg border border-slate-200 px-4 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
              >
                {request.cancelLabel}
              </button>
            )}
            <button
              type="submit"
              className={cn(
                "h-9 rounded-lg px-4 text-[13px] font-medium text-white",
                request.kind === "confirm" && request.tone === "danger"
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-sidebar hover:bg-slate-800",
              )}
            >
              {request.confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
