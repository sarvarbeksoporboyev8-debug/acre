"use client";

import Link from "next/link";
import {
  FileText,
  FileSignature,
  FileCog,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useAsyncData } from "@/hooks/use-async-data";
import { SkeletonTable } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { useStore } from "@/components/providers/store-provider";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "Проект внутреннего регламента": FileSignature,
  "Чек-лист проверки контрагента": FileText,
  "Инструкция для сотрудников": FileCog,
};

async function fetchDocuments() {
  const res = await fetch("/api/documents", { headers: { "Content-Type": "application/json" } });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error);
  return json.data as {
    id: string;
    title: string;
    status: string;
    version: string;
    created_at: string;
    fn_id: string;
    function_title: string;
  }[];
}

export default function DocumentsPage() {
  const { approvedDocs } = useStore();
  const { state, refetch } = useAsyncData(fetchDocuments);

  if (state.status === "loading" || state.status === "idle") {
    return (
      <>
        <TopBar title="Документы" breadcrumb="Проекты внутренних регламентов" />
        <main className="flex-1 overflow-auto p-6">
          <SkeletonTable rows={5} />
        </main>
      </>
    );
  }

  if (state.status === "error") {
    return (
      <>
        <TopBar title="Документы" breadcrumb="Проекты внутренних регламентов" />
        <main className="flex-1 overflow-auto p-6">
          <ErrorState onRetry={refetch} />
        </main>
      </>
    );
  }

  const docs = state.data;

  return (
    <>
      <TopBar title="Документы" breadcrumb="Проекты внутренних регламентов" />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
          <section className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-3 border-b border-border">
              <h3 className="text-sm font-semibold tracking-tight">
                Сгенерированные документы
              </h3>
              <p className="text-xs text-muted-foreground">
                Все проекты регламентов, чек-листов и инструкций
              </p>
            </div>
            <div className="divide-y divide-border">
              {docs.map((d) => {
                const Icon = iconMap[d.title] || FileText;
                const approved = d.status === "утверждён" || approvedDocs[d.id];
                return (
                  <div
                    key={d.id}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30"
                  >
                    <div className="h-10 w-10 rounded-lg bg-muted grid place-items-center shrink-0">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {d.title}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {d.function_title} • {d.fn_id} • {d.version}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${
                          approved
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-muted text-muted-foreground border-border"
                        }`}
                      >
                        {approved ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {approved ? "Утверждён" : d.status}
                      </span>
                      <Link
                        href={`/documents/${d.id}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-3 text-xs hover:bg-accent"
                      >
                        Открыть
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
              {docs.length === 0 && (
                <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                  Нет сгенерированных документов
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
