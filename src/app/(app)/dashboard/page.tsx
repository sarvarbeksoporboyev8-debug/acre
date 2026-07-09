"use client";

import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Activity,
  ArrowUpRight,
  History as HistoryIcon,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useAsyncData } from "@/hooks/use-async-data";
import { SkeletonKpiGrid, SkeletonTable, SkeletonCard } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { fetchActivities } from "@/lib/api";

const heatmapRows = [
  { dept: "Закупки", cells: [3, 3, 3, 2, 3, 2, 3, 2, 3, 2, 2, 3] },
  { dept: "HR", cells: [2, 3, 2, 1, 2, 3, 2, 2, 2, 2, 1, 2] },
  { dept: "Финансы", cells: [2, 2, 2, 2, 3, 2, 1, 2, 2, 2, 1, 1] },
  { dept: "Право", cells: [1, 2, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1] },
  { dept: "ИТ", cells: [1, 1, 2, 1, 1, 1, 1, 1, 2, 2, 0, 1] },
  { dept: "Хоз.", cells: [1, 1, 0, 0, 1, 1, 1, 1, 2, 2, 0, 0] },
  { dept: "Аудит", cells: [0, 1, 2, 1, 1, 0, 0, 0, 1, 0, 0, 0] },
  { dept: "Канц.", cells: [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0] },
];

const heatColor = (v: number) =>
  v >= 3
    ? "bg-red-500/80"
    : v === 2
    ? "bg-amber-400/80"
    : v === 1
    ? "bg-emerald-400/60"
    : "bg-muted";

const dynamics = [12, 9, 14, 18, 22, 17, 25, 23, 16, 11, 8, 6];
const maxDyn = Math.max(...dynamics);
const months = [
  "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек", "Янв", "Фев", "Мар", "Апр",
];

async function fetchDashboard() {
  const res = await fetch("/api/dashboard", { headers: { "Content-Type": "application/json" } });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error);
  return json.data as {
    kpis: {
      uploads: number;
      functions: number;
      pending: number;
      assessed: number;
      review: number;
      avgScore: number;
      highRisk: number;
    };
    depts: { title: string; score: number; level: string }[];
  };
}

export default function DashboardPage() {
  const { state, refetch } = useAsyncData(fetchDashboard);

  if (state.status === "loading" || state.status === "idle") {
    return (
      <>
        <TopBar title="Дашборд руководства" breadcrumb="Обзор • II кв. 2026" />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-7xl px-6 py-8 space-y-6">
            <SkeletonKpiGrid count={4} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <SkeletonTable rows={6} />
              </div>
              <SkeletonCard />
            </div>
            <SkeletonCard />
          </div>
        </main>
      </>
    );
  }

  if (state.status === "error") {
    return (
      <>
        <TopBar title="Дашборд руководства" breadcrumb="Обзор • II кв. 2026" />
        <main className="flex-1 overflow-auto p-6">
          <ErrorState onRetry={refetch} />
        </main>
      </>
    );
  }

  const data = state.data;

  const kpis = [
    {
      label: "Средний риск-скор",
      value: String(data.kpis.avgScore || "0"),
      unit: "/ 12",
      delta: "Актуально",
      trend: "down",
      icon: Activity,
    },
    {
      label: "Функций к оценке",
      value: String(data.kpis.pending),
      unit: `из ${data.kpis.functions}`,
      delta: `${data.kpis.assessed} оценено`,
      trend: "up",
      icon: ShieldAlert,
    },
    {
      label: "Оценено функций",
      value: String(data.kpis.assessed),
      unit: "",
      delta: `${data.kpis.review} на проверке`,
      trend: "up",
      icon: ShieldCheck,
    },
    {
      label: "Документов загружено",
      value: String(data.kpis.uploads),
      unit: "",
      delta: "",
      trend: "up",
      icon: FileText,
    },
  ];

  return (
    <>
      <TopBar
        title="Дашборд руководства"
        breadcrumb="Обзор • II кв. 2026"
      />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-7xl px-6 py-8 space-y-6">
          {/* KPI tiles */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {kpis.map((k) => {
              const Icon = k.icon;
              const TrendIcon = k.trend === "up" ? TrendingUp : TrendingDown;
              const trendGood =
                (k.trend === "down" &&
                  (k.label.includes("риск") || k.label.includes("красной"))) ||
                (k.trend === "up" &&
                  (k.label.includes("контролем") || k.label.includes("сгенериров") || k.label.includes("Оценено")));
              const trendClass = trendGood ? "text-emerald-600" : "text-red-600";
              return (
                <div
                  key={k.label}
                  className="rounded-xl border border-border bg-card p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {k.label}
                    </span>
                    <div className="h-7 w-7 rounded-md bg-muted grid place-items-center text-muted-foreground">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-semibold tracking-tight">
                      {k.value}
                    </span>
                    {k.unit && (
                      <span className="text-xs text-muted-foreground">
                        {k.unit}
                      </span>
                    )}
                  </div>
                  {k.delta && (
                    <div className={`inline-flex items-center gap-1 text-xs ${trendClass}`}>
                      <TrendIcon className="h-3 w-3" />
                      {k.delta}
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Leaderboard */}
            <section className="lg:col-span-2 rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-border">
                <div>
                  <h3 className="text-sm font-semibold tracking-tight">
                    Рейтинг функций по риску
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    От высокого к низкому
                  </p>
                </div>
                <Link
                  href="/functions"
                  className="inline-flex items-center gap-1 text-xs text-foreground hover:underline"
                >
                  Все
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              <table className="w-full text-sm">
                <thead className="text-[11px] uppercase tracking-wide text-muted-foreground bg-muted/40">
                  <tr>
                    <th className="text-left px-5 py-2.5 w-10">№</th>
                    <th className="text-left px-2 py-2.5">Функция</th>
                    <th className="text-left px-2 py-2.5 w-32">Риск-скор</th>
                    <th className="text-left px-2 py-2.5">Уровень</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.depts.map((d, i) => {
                    const tone =
                      d.score >= 8
                        ? "text-red-700"
                        : d.score >= 4
                        ? "text-amber-700"
                        : "text-emerald-700";
                    return (
                      <tr key={d.title} className="hover:bg-muted/30">
                        <td className="px-5 py-3 text-xs text-muted-foreground">
                          {i + 1}
                        </td>
                        <td className="px-2 py-3 font-medium">{d.title}</td>
                        <td className={`px-2 py-3 font-semibold ${tone}`}>
                          {d.score.toFixed(1)}
                        </td>
                        <td className="px-2 py-3 text-xs text-muted-foreground">
                          {d.level}
                        </td>
                      </tr>
                    );
                  })}
                  {data.depts.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-sm text-muted-foreground">
                        Нет оценённых функций
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </section>

            {/* Dynamics chart */}
            <section className="rounded-xl border border-border bg-card p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Динамика нарушений
                </h3>
                <p className="text-xs text-muted-foreground">
                  Зарегистрировано за 12 месяцев
                </p>
              </div>
              <div className="flex items-end gap-1.5 h-40">
                {dynamics.map((v, i) => (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <div
                      className="w-full rounded-t bg-foreground/80"
                      style={{ height: `${(v / maxDyn) * 100}%` }}
                    />
                    <div className="text-[9px] text-muted-foreground">
                      {months[i]}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                <span className="text-muted-foreground">Пик: Ноя — 25</span>
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <TrendingDown className="h-3 w-3" />
                  −76% с пика
                </span>
              </div>
            </section>
          </div>

          {/* Activity feed */}
          <ActivityFeed />

          {/* Risk heatmap */}
          <section className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Карта рисков: подразделения × критерии опросника
                </h3>
                <p className="text-xs text-muted-foreground">
                  Агрегированные ответы по 12 критериям
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <Legend color="bg-muted" label="0" />
                <Legend color="bg-emerald-400/60" label="низкий" />
                <Legend color="bg-amber-400/80" label="средний" />
                <Legend color="bg-red-500/80" label="высокий" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead>
                  <tr>
                    <th className="text-left pr-3 py-1 text-muted-foreground font-medium w-24">
                      Подр.
                    </th>
                    {Array.from({ length: 12 }).map((_, i) => (
                      <th
                        key={i}
                        className="px-0.5 py-1 text-muted-foreground text-[10px] font-medium"
                      >
                        Q{i + 1}
                      </th>
                    ))}
                    <th className="pl-3 py-1 text-muted-foreground font-medium w-16">
                      Σ
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {heatmapRows.map((r) => {
                    const sum = r.cells.reduce((a, b) => a + b, 0);
                    return (
                      <tr key={r.dept}>
                        <td className="pr-3 py-1 font-medium">{r.dept}</td>
                        {r.cells.map((v, i) => (
                          <td key={i} className="px-0.5 py-1">
                            <div
                              className={`h-7 rounded-sm ${heatColor(v)} grid place-items-center text-[10px] ${
                                v >= 2 ? "text-white" : "text-foreground/70"
                              }`}
                            >
                              {v || ""}
                            </div>
                          </td>
                        ))}
                        <td className="pl-3 py-1 font-semibold">{sum}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className={`h-3 w-3 rounded-sm ${color}`} />
      {label}
    </span>
  );
}

function ActivityFeed() {
  const { state } = useAsyncData(async () => {
    try {
      return await fetchActivities();
    } catch {
      return [];
    }
  });

  const activities = state.status === "success" ? state.data : [];

  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold tracking-tight flex items-center gap-2">
            <HistoryIcon className="h-4 w-4" />
            Последние действия
          </h3>
          <p className="text-xs text-muted-foreground">
            Журнал активности пользователей
          </p>
        </div>
      </div>
      <div className="divide-y divide-border">
        {activities.slice(0, 6).map((a) => (
          <div key={a.id} className="flex items-start gap-3 py-3">
            <div className="h-8 w-8 rounded-md bg-muted grid place-items-center shrink-0 text-xs font-semibold">
              {a.user_initials || "??"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm">
                <span className="font-medium">{a.user_name || "Система"}</span>{" "}
                <span className="text-muted-foreground">{a.action}</span>
                {a.entity_id && (
                  <span className="text-muted-foreground"> {a.entity_id}</span>
                )}
              </div>
              {a.details && (
                <div className="text-xs text-muted-foreground truncate">
                  {a.details}
                </div>
              )}
            </div>
            <div className="text-[11px] text-muted-foreground shrink-0">
              {a.created_at
                ? new Date(a.created_at).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <div className="py-6 text-center text-sm text-muted-foreground">
            Нет записей в журнале
          </div>
        )}
      </div>
    </section>
  );
}
