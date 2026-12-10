"use client";

import type { ReactNode } from "react";

import { AppDialogProvider } from "@/components/dialog";
import { ToastProvider } from "@/components/toast-provider";

export function WebsiteAdminProviders({ children }: { children: ReactNode }) {
  return (
    <AppDialogProvider>
      {children}
      <ToastProvider />
    </AppDialogProvider>
  );
}
