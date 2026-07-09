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
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/upload", label: "Загрузка", icon: Upload },
  { href: "/functions", label: "Функции", icon: ListChecks },
  { href: "/questionnaire/demo", label: "Опросник", icon: ClipboardList },
  { href: "/report/demo", label: "Отчёт о риске", icon: FileWarning },
  { href: "/dashboard", label: "Дашборд", icon: LayoutDashboard },
  { href: "/documents/demo", label: "Документы", icon: FileText },
];

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent"
        aria-label="Открыть меню"
      >
        <Menu className="h-5 w-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 bg-sidebar text-sidebar-foreground border-r border-sidebar-border animate-in slide-in-from-left duration-200 flex flex-col">
            <div className="h-16 flex items-center justify-between px-5 border-b border-sidebar-border">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-sidebar-primary text-sidebar-primary-foreground grid place-items-center">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-sm font-semibold tracking-tight">
                    ACRE
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    AI Corruption Risk Engine
                  </span>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="h-8 w-8 rounded-md grid place-items-center text-muted-foreground hover:bg-sidebar-accent"
                aria-label="Закрыть"
              >
                <X className="h-4 w-4" />
              </button>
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
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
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
                onClick={() => setOpen(false)}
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
          </div>
        </div>
      )}
    </>
  );
}
