"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useStore } from "@/components/providers/store-provider";

export function useAuthGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const { auth, logout } = useStore();

  useEffect(() => {
    if (pathname === "/login") return;
    if (!auth.isLoggedIn) {
      router.replace("/login");
    }
  }, [auth.isLoggedIn, pathname, router]);

  return { auth, logout };
}
