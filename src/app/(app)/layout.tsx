"use client";

import { AppSidebar } from "@/components/app/sidebar";
import { useAuthGuard } from "@/hooks/use-auth-guard";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useAuthGuard();

  return (
    <div className="flex flex-1 min-h-0">
      <AppSidebar />
      <div className="flex flex-col flex-1 min-w-0">{children}</div>
    </div>
  );
}
