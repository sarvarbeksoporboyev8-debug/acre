"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Upload,
  ListChecks,
  ClipboardList,
  FileWarning,
  LayoutDashboard,
  FileText,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/providers/store-provider";
import { Users } from "lucide-react";

const baseNav = [
  { href: "/upload", label: "Загрузка", icon: Upload },
  { href: "/functions", label: "Функции", icon: ListChecks },
  { href: "/questionnaire/demo", label: "Опросник", icon: ClipboardList },
  { href: "/report/demo", label: "Отчёт о риске", icon: FileWarning },
  { href: "/dashboard", label: "Дашборд", icon: LayoutDashboard },
  { href: "/documents", label: "Документы", icon: FileText },
];

const adminNav = [
  { href: "/admin/users", label: "Пользователи", icon: Users },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { auth } = useStore();
  const isAdmin = auth.user.role.toLowerCase().includes("офицер") || auth.user.role.toLowerCase().includes("admin");
  const nav = isAdmin ? [...baseNav, ...adminNav] : baseNav;
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="h-16 flex items-center gap-2 px-5 border-b border-sidebar-border">
        <div className="h-8 w-8 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">ACRE</span>
          <span className="text-[11px] text-muted-foreground">
            AI Corruption Risk Engine
          </span>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href ||
            (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-3 pb-2">
        <Link
          href="/login"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
        >
          <LogOut className="h-4 w-4" />
          <span>Выйти</span>
        </Link>
      </div>
      <div className="p-4 border-t border-sidebar-border text-[11px] text-muted-foreground leading-snug">
        Соответствует ПП-270.
        <br />
        Демо-стенд • v0.1
      </div>
    </aside>
  );
}
