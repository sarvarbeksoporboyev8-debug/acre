"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Check,
  Globe,
  Menu,
  X,
} from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";
import { fetchMe, fetchNotifications } from "@/lib/api";
import {
  DropdownMenu,
  DropdownItem,
  DropdownSeparator,
  DropdownLabel,
} from "@/components/ui/dropdown-menu";
import { Dialog } from "@/components/ui/dialog";

const fallbackNotifications = [
  {
    id: "1",
    text: "AI извлёк 17 функций из Положения_Департамент_закупок_2026.docx",
    time: "14:32",
    read: false,
  },
  {
    id: "2",
    text: "Опросник f-02 заполнен — высокий риск (9.5)",
    time: "12:15",
    read: false,
  },
  {
    id: "3",
    text: "Проект регламента утверждён и опубликован",
    time: "Вчера",
    read: true,
  },
];

export function TopBar({
  title,
  breadcrumb,
}: {
  title: string;
  breadcrumb?: string;
}) {
  const { toast } = useToast();
  const { auth, logout } = useStore();
  const [userName, setUserName] = useState(auth.user.name);
  const [userInitials, setUserInitials] = useState(auth.user.initials);
  const [userRole, setUserRole] = useState(auth.user.role);

  useEffect(() => {
    if (auth.isLoggedIn) {
      fetchMe()
        .then((u) => {
          setUserName(u.name);
          setUserInitials(u.initials);
          setUserRole(u.role);
        })
        .catch(() => {});
    }
  }, [auth.isLoggedIn]);
  const [lang, setLang] = useState<"ru" | "uz">("ru");
  const [notifs, setNotifs] = useState(fallbackNotifications);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifs.filter((n) => !n.read).length;

  useEffect(() => {
    if (auth.isLoggedIn) {
      fetchNotifications()
        .then((data) => {
          if (data.length > 0) {
            const mapped = data.map((n) => ({
              ...n,
              time: n.time
                ? new Date(n.time).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "",
            }));
            setNotifs(mapped);
          }
        })
        .catch(() => {});
    }
  }, [auth.isLoggedIn]);

  const markAllRead = () => {
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    toast("Все уведомления прочитаны", "info");
  };

  const markRead = (id: string) => {
    setNotifs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAll = () => {
    setNotifs([]);
    setNotifOpen(false);
    toast("Уведомления очищены", "info");
  };

  return (
    <header className="h-16 shrink-0 border-b border-border bg-background flex items-center justify-between px-4 sm:px-6 gap-4">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile hamburger */}
        <MobileMenuTrigger />

        <div className="flex flex-col leading-tight min-w-0">
          {breadcrumb && (
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground truncate">
              {breadcrumb}
            </span>
          )}
          <h1 className="text-base font-semibold tracking-tight truncate">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Language switcher */}
        <div className="hidden sm:flex items-center rounded-md border border-border bg-muted/40 text-xs overflow-hidden">
          <button
            onClick={() => {
              setLang("ru");
              toast("Язык интерфейса: Русский", "info", 2000);
            }}
            className={`px-3 py-1.5 transition-colors ${
              lang === "ru"
                ? "bg-background font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            РУ
          </button>
          <button
            onClick={() => {
              setLang("uz");
              toast("Interfeys tili: O'zbek", "info", 2000);
            }}
            className={`px-3 py-1.5 transition-colors ${
              lang === "uz"
                ? "bg-background font-medium"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            UZ
          </button>
        </div>

        {/* Notifications */}
        <DropdownMenu
          trigger={
            <button className="relative h-9 w-9 rounded-md border border-border grid place-items-center text-muted-foreground hover:bg-accent hover:text-accent-foreground">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-red-600 text-[10px] font-medium text-white grid place-items-center px-1">
                  {unreadCount}
                </span>
              )}
            </button>
          }
          align="right"
          className="w-80"
        >
          <div className="flex items-center justify-between px-2.5 py-2">
            <span className="text-sm font-semibold">Уведомления</span>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-[11px] text-primary hover:underline"
                >
                  Прочитать всё
                </button>
              )}
              {notifs.length > 0 && (
                <button
                  onClick={clearAll}
                  className="text-[11px] text-muted-foreground hover:text-foreground ml-2"
                >
                  Очистить
                </button>
              )}
            </div>
          </div>
          <DropdownSeparator />
          {notifs.length === 0 ? (
            <div className="px-2.5 py-6 text-center text-sm text-muted-foreground">
              Нет новых уведомлений
            </div>
          ) : (
            <div className="max-h-64 overflow-auto">
              {notifs.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markRead(n.id)}
                  className={`flex w-full items-start gap-2 rounded-md px-2.5 py-2 text-left text-sm hover:bg-accent ${
                    n.read ? "opacity-60" : ""
                  }`}
                >
                  {!n.read && (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  )}
                  <div className="flex-1">
                    <div className="text-xs leading-snug">{n.text}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">
                      {n.time}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </DropdownMenu>

        {/* User dropdown */}
        <DropdownMenu
          trigger={
            <button className="flex items-center gap-2 rounded-md border border-border pl-1 pr-2 py-1 hover:bg-accent">
              <div className="h-7 w-7 rounded-full bg-primary text-primary-foreground grid place-items-center text-[11px] font-semibold">
                {userInitials}
              </div>
              <div className="hidden sm:flex flex-col leading-tight text-left">
                <span className="text-xs font-medium">{userName}</span>
                <span className="text-[11px] text-muted-foreground">
                  {userRole}
                </span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          }
          align="right"
        >
          <DropdownLabel>Аккаунт</DropdownLabel>
          <DropdownItem
            onClick={() => toast("Профиль в разработке", "info")}
          >
            <User className="h-4 w-4" />
            Профиль
          </DropdownItem>
          <DropdownItem
            onClick={() => toast("Настройки в разработке", "info")}
          >
            <Settings className="h-4 w-4" />
            Настройки
          </DropdownItem>
          <DropdownSeparator />
          <DropdownItem
            onClick={() => {
              logout();
              toast("Выход из системы", "info");
              setTimeout(() => {
                window.location.href = "/login";
              }, 600);
            }}
          >
            <LogOut className="h-4 w-4" />
            Выйти
          </DropdownItem>
        </DropdownMenu>
      </div>
    </header>
  );
}

function MobileMenuTrigger() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { logout } = useStore();

  // For the mobile menu, we'll just show a toast that it's available on larger screens
  // Actually, let's build a minimal mobile nav overlay here
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent"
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
                  <Globe className="h-4 w-4" />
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
            <MobileNav onNavigate={() => setOpen(false)} />
            <div className="px-3 pb-2">
              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                  toast("Выход из системы", "info");
                  setTimeout(() => {
                    window.location.href = "/login";
                  }, 600);
                }}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
              >
                <LogOut className="h-4 w-4" />
                <span>Выйти</span>
              </button>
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

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  const nav = [
    { href: "/upload", label: "Загрузка" },
    { href: "/functions", label: "Функции" },
    { href: "/questionnaire/demo", label: "Опросник" },
    { href: "/report/demo", label: "Отчёт о риске" },
    { href: "/dashboard", label: "Дашборд" },
    { href: "/documents", label: "Документы" },
  ];

  return (
    <nav className="flex-1 px-3 py-4 space-y-0.5">
      {nav.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(href);
        return (
          <a
            key={href}
            href={href}
            onClick={(e) => {
              e.preventDefault();
              onNavigate();
              window.location.href = href;
            }}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
            }`}
          >
            <span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
