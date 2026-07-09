"use client";

import { ToastProvider } from "./toast-provider";
import { StoreProvider } from "./store-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <ToastProvider>{children}</ToastProvider>
    </StoreProvider>
  );
}
