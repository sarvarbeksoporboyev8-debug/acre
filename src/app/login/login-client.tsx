"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  User,
  Lock,
  ArrowRight,
  Info,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";
import { loginUser } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { login: doLogin } = useStore();
  const [loading, setLoading] = useState(false);
  const [loginValue, setLoginValue] = useState("s.soporboyev");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginValue.trim() || !password.trim()) {
      toast("Введите логин и пароль", "warning");
      return;
    }
    setLoading(true);
    try {
      const res = await loginUser({ login: loginValue, password });
      localStorage.setItem("acre-token", res.token);
      setLoading(false);
      doLogin();
      toast("Успешный вход", "success");
      router.push("/upload");
    } catch {
      setLoading(false);
      toast("Неверный логин или пароль", "error");
    }
  };

  return (
    <div className="flex-1 grid lg:grid-cols-2 min-h-full">
      {/* Left — form */}
      <div className="flex flex-col justify-between p-10 lg:p-14 bg-background">
        <header className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-lg bg-primary text-primary-foreground grid place-items-center">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight">ACRE</span>
            <span className="text-[11px] text-muted-foreground">
              AI Corruption Risk Engine
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-sm flex flex-col gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Вход в систему
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Учётные данные выдаёт администратор вашей организации.
              Самостоятельная регистрация не предусмотрена.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Логин
              </span>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  name="login"
                  placeholder="s.soporboyev"
                  value={loginValue}
                  onChange={(e) => setLoginValue(e.target.value)}
                  className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring/40"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                Пароль
              </span>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring/40"
                />
              </div>
            </label>

            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="h-4 w-4 rounded border-border"
              />
              Запомнить на этом устройстве
            </label>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Войти
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="flex items-start gap-2 rounded-md border border-border bg-muted/40 p-3 text-xs text-muted-foreground leading-relaxed">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              Забыли пароль? Обратитесь к администратору вашей организации —
              самостоятельный сброс недоступен.
            </span>
          </div>
        </main>

        <footer className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>ACRE v0.1 • Соответствует ПП-270</span>
          <div className="flex items-center rounded-md border border-border text-xs overflow-hidden">
            <button className="px-2.5 py-1 bg-background font-medium">РУ</button>
            <button className="px-2.5 py-1 text-muted-foreground hover:text-foreground">
              UZ
            </button>
          </div>
        </footer>
      </div>

      {/* Right — visual */}
      <div className="hidden lg:flex flex-col justify-between bg-foreground text-background p-14 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="grid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative space-y-1.5">
          <div className="text-[11px] uppercase tracking-widest text-background/60">
            Доступ только для уполномоченных сотрудников
          </div>
          <div className="text-xs text-background/60">
            Все действия в системе фиксируются в журнале аудита.
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <div className="text-3xl font-semibold tracking-tight leading-snug">
            Оценка коррупционных рисков
            <br />
            <span className="text-background/60">
              силами AI — за минуты, а не за недели.
            </span>
          </div>
          <ul className="space-y-3 text-sm text-background/80">
            <Feature>Извлечение функций из положений подразделения</Feature>
            <Feature>Скоринг по 12 критериям опросника</Feature>
            <Feature>AI-рекомендации и шаблоны регламентов</Feature>
          </ul>
        </div>

        <div className="relative flex items-center justify-between text-[11px] text-background/50">
          <span>© 2026 ACRE • All rights reserved</span>
          <Link href="#" className="hover:text-background">
            Политика конфиденциальности
          </Link>
        </div>
      </div>
    </div>
  );
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-background" />
      <span>{children}</span>
    </li>
  );
}
