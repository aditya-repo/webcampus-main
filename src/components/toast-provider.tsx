"use client";

import { Toaster } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        className:
          "!rounded-lg !border !border-slate-200 !bg-white !px-3 !py-2.5 !text-[13px] !font-medium !text-slate-800 !shadow-lg",
        success: {
          iconTheme: { primary: "#059669", secondary: "#ffffff" },
        },
        error: {
          iconTheme: { primary: "#dc2626", secondary: "#ffffff" },
        },
      }}
    />
  );
}
