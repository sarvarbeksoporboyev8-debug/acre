"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Pencil,
  Trash2,
  Plus,
  FileText,
  CircleDot,
  ClipboardList,
  Loader2,
  Search,
  Check,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";
import { SkeletonTable } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { useAsyncData } from "@/hooks/use-async-data";
import { fetchFunctions, createFunction, updateFunction, deleteFunction, bulkFunctions } from "@/lib/api";

type Confidence = "high" | "med" | "low";
type Status = "pending" | "assessed" | "review";

type ExtractedFn = {
  id: string;
  title: string;
  powers: string;
  responsibility: string;
  source: string;
  confidence: Confidence;
  status: Status;
};

const confBadge: Record<
  Confidence,
  { label: string; className: string }
> = {
  high: {
    label: "Высокая",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  med: {
    label: "Средняя",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  low: {
    label: "Низкая",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

const statusBadge: Record<Status, { label: string; className: string }> = {
  pending: {
    label: "К опросу",
    className: "bg-muted text-muted-foreground border-border",
  },
  assessed: {
    label: "Оценено",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  review: {
    label: "На проверке",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
};

const PAGE_SIZE = 5;

export default function FunctionsPage() {
  const { toast } = useToast();
  const { functions: fns, setFunctions } = useStore();
  const { state: loadState, refetch } = useAsyncData(async () => {
    const data = await fetchFunctions();
    setFunctions(data);
    return data;
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [reextracting, setReextracting] = useState(false);

  // Modals
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editFn, setEditFn] = useState<ExtractedFn | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState("");
  const [formPowers, setFormPowers] = useState("");
  const [formResp, setFormResp] = useState("");
  const [formSource, setFormSource] = useState("");
  const [formConf, setFormConf] = useState<Confidence>("high");

  const filtered = useMemo(() => {
    return fns.filter((f) => {
      const matchesSearch =
        !search ||
        f.title.toLowerCase().includes(search.toLowerCase()) ||
        f.powers.toLowerCase().includes(search.toLowerCase()) ||
        f.responsibility.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || f.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [fns, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    const pageIds = new Set(pageItems.map((f) => f.id));
    const allSelected = pageItems.every((f) => selected.has(f.id));
    setSelected((prev) => {
      const next = new Set(prev);
      pageIds.forEach((id) => {
        if (allSelected) next.delete(id);
        else next.add(id);
      });
      return next;
    });
  };

  const openAdd = () => {
    setFormTitle("");
    setFormPowers("");
    setFormResp("");
    setFormSource("");
    setFormConf("high");
    setAddOpen(true);
  };

  const submitAdd = async () => {
    if (!formTitle.trim()) {
      toast("Введите название функции", "warning");
      return;
    }
    const id = `f-${String(fns.length + 1).padStart(2, "0")}`;
    try {
      await createFunction({
        fn_id: id,
        title: formTitle,
        powers: formPowers || "—",
        responsibility: formResp || "—",
        source: formSource || "—",
        confidence: formConf,
      });
      setFunctions([
        ...fns,
        {
          id,
          title: formTitle,
          powers: formPowers || "—",
          responsibility: formResp || "—",
          source: formSource || "—",
          confidence: formConf,
          status: "pending",
        },
      ]);
      setAddOpen(false);
      toast("Функция добавлена", "success");
    } catch (e) {
      toast("Ошибка добавления", "error");
    }
  };

  const openEdit = (f: ExtractedFn) => {
    setEditFn(f);
    setFormTitle(f.title);
    setFormPowers(f.powers);
    setFormResp(f.responsibility);
    setFormSource(f.source);
    setFormConf(f.confidence);
    setEditOpen(true);
  };

  const submitEdit = async () => {
    if (!editFn || !formTitle.trim()) {
      toast("Введите название функции", "warning");
      return;
    }
    try {
      await updateFunction(editFn.id, {
        title: formTitle,
        powers: formPowers,
        responsibility: formResp,
        source: formSource,
        confidence: formConf,
      });
      setFunctions(
        fns.map((f) =>
          f.id === editFn.id
            ? {
                ...f,
                title: formTitle,
                powers: formPowers,
                responsibility: formResp,
                source: formSource,
                confidence: formConf,
              }
            : f
        )
      );
      setEditOpen(false);
      toast("Изменения сохранены", "success");
    } catch (e) {
      toast("Ошибка сохранения", "error");
    }
  };

  const openDelete = (id: string) => {
    setDeleteId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteFunction(deleteId);
      setFunctions(fns.filter((f) => f.id !== deleteId));
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(deleteId);
        return next;
      });
      setDeleteOpen(false);
      toast("Функция удалена", "info");
    } catch (e) {
      toast("Ошибка удаления", "error");
    }
  };

  const handleReextract = () => {
    setReextracting(true);
    setTimeout(() => {
      setReextracting(false);
      toast("Функции переизвлечены — обнаружено 17 функций", "success");
    }, 1500);
  };

  const stats = useMemo(() => {
    return {
      total: fns.length,
      pending: fns.filter((f) => f.status === "pending").length,
      assessed: fns.filter((f) => f.status === "assessed").length,
      review: fns.filter((f) => f.status === "review").length,
    };
  }, [fns]);

  return (
    <>
      <TopBar
        title="Извлечённые функции и полномочия"
        breadcrumb="Шаг 2 из 4 • Положение_Департамент_закупок_2026.docx"
      />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
          {loadState.status === "loading" && (
            <>
              <div className="rounded-xl border border-border bg-card p-5 flex items-center gap-4">
                <div className="h-11 w-11 rounded-lg bg-muted animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 w-48 bg-muted rounded animate-pulse" />
                  <div className="h-3 w-72 bg-muted rounded animate-pulse" />
                </div>
              </div>
              <SkeletonTable rows={5} />
            </>
          )}
          {loadState.status === "error" && (
            <ErrorState onRetry={refetch} />
          )}
          {loadState.status !== "loading" && loadState.status !== "error" && (
          <>
          {/* Summary banner */}
          <section className="rounded-xl border border-border bg-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 rounded-lg bg-primary text-primary-foreground grid place-items-center">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <div className="text-sm font-semibold tracking-tight">
                  AI извлёк {stats.total} функций из положения
                </div>
                <div className="text-xs text-muted-foreground leading-snug max-w-xl">
                  Источник:{" "}
                  <span className="font-medium text-foreground">
                    Положение_Департамент_закупок_2026.docx
                  </span>{" "}
                  • 24 страницы • NLP-модель ACRE v0.1 • уверенность 87%
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <MiniStat label="Всего" value={String(stats.total)} />
              <MiniStat
                label="К опросу"
                value={String(stats.pending)}
                tone="muted"
              />
              <MiniStat
                label="Оценено"
                value={String(stats.assessed)}
                tone="success"
              />
              <MiniStat
                label="На проверке"
                value={String(stats.review)}
                tone="info"
              />
            </div>
          </section>

          {/* Table */}
          <section className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-3 border-b border-border gap-3">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="search"
                    placeholder="Поиск по функциям…"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="h-9 w-64 rounded-md border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as any);
                    setPage(1);
                  }}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="all">Все статусы</option>
                  <option value="pending">К опросу</option>
                  <option value="assessed">Оценено</option>
                  <option value="review">На проверке</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                {selected.size > 0 && (
                  <>
                    <select
                      onChange={async (e) => {
                        const val = e.target.value as Status;
                        if (!val) return;
                        try {
                          await bulkFunctions({ action: "update_status", ids: Array.from(selected), status: val });
                          setFunctions(fns.map((f) => selected.has(f.id) ? { ...f, status: val } : f));
                          setSelected(new Set());
                          toast(`Статус обновлён для ${selected.size} функций`, "success");
                        } catch {
                          toast("Ошибка массового обновления", "error");
                        }
                      }}
                      className="h-9 rounded-md border border-input bg-background px-2 text-xs"
                      defaultValue=""
                    >
                      <option value="" disabled>Сменить статус</option>
                      <option value="pending">К опросу</option>
                      <option value="assessed">Оценено</option>
                      <option value="review">На проверке</option>
                    </select>
                    <button
                      onClick={async () => {
                        if (!confirm(`Удалить ${selected.size} функций?`)) return;
                        try {
                          await bulkFunctions({ action: "delete", ids: Array.from(selected) });
                          setFunctions(fns.filter((f) => !selected.has(f.id)));
                          setSelected(new Set());
                          toast(`${selected.size} функций удалено`, "info");
                        } catch {
                          toast("Ошибка массового удаления", "error");
                        }
                      }}
                      className="inline-flex h-9 items-center gap-1 rounded-md border border-red-200 bg-red-50 px-3 text-xs text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Удалить ({selected.size})
                    </button>
                  </>
                )}
                <button
                  onClick={openAdd}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm hover:bg-accent"
                >
                  <Plus className="h-4 w-4" />
                  Добавить функцию
                </button>
                <button
                  onClick={handleReextract}
                  disabled={reextracting}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm hover:bg-accent disabled:opacity-60"
                >
                  {reextracting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Переизвлечь
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="text-left px-5 py-3 w-12">
                      <input
                        type="checkbox"
                        checked={
                          pageItems.length > 0 &&
                          pageItems.every((f) => selected.has(f.id))
                        }
                        onChange={toggleSelectAll}
                        className="h-4 w-4 rounded border-border"
                      />
                    </th>
                    <th className="text-left px-2 py-3 w-16">ID</th>
                    <th className="text-left px-2 py-3">Функция</th>
                    <th className="text-left px-2 py-3">Полномочия</th>
                    <th className="text-left px-2 py-3">Зона ответственности</th>
                    <th className="text-left px-2 py-3">Источник</th>
                    <th className="text-left px-2 py-3">Уверенность AI</th>
                    <th className="text-left px-2 py-3">Статус</th>
                    <th className="text-right px-5 py-3">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageItems.map((f) => {
                    const cb = confBadge[f.confidence];
                    const sb = statusBadge[f.status];
                    return (
                      <tr key={f.id} className="hover:bg-muted/30">
                        <td className="px-5 py-3 align-top">
                          <input
                            type="checkbox"
                            checked={selected.has(f.id)}
                            onChange={() => toggleSelect(f.id)}
                            className="h-4 w-4 rounded border-border mt-1"
                          />
                        </td>
                        <td className="px-2 py-3 align-top font-mono text-xs text-muted-foreground">
                          {f.id}
                        </td>
                        <td className="px-2 py-3 align-top font-medium max-w-xs">
                          {f.title}
                        </td>
                        <td className="px-2 py-3 align-top text-muted-foreground max-w-xs">
                          {f.powers}
                        </td>
                        <td className="px-2 py-3 align-top text-muted-foreground max-w-xs">
                          {f.responsibility}
                        </td>
                        <td className="px-2 py-3 align-top text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {f.source}
                          </span>
                        </td>
                        <td className="px-2 py-3 align-top">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] ${cb.className}`}
                          >
                            <CircleDot className="h-3 w-3" />
                            {cb.label}
                          </span>
                        </td>
                        <td className="px-2 py-3 align-top">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] ${sb.className}`}
                          >
                            {sb.label}
                          </span>
                        </td>
                        <td className="px-5 py-3 align-top text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => openEdit(f)}
                              className="h-8 w-8 rounded-md hover:bg-accent grid place-items-center text-muted-foreground"
                              title="Редактировать"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => openDelete(f.id)}
                              className="h-8 w-8 rounded-md hover:bg-accent grid place-items-center text-muted-foreground"
                              title="Удалить"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            <Link
                              href={`/questionnaire/${f.id}`}
                              className="ml-1 inline-flex h-8 items-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                            >
                              <ClipboardList className="h-3.5 w-3.5" />
                              Опросник
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {pageItems.length === 0 && (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-5 py-10 text-center text-sm text-muted-foreground"
                      >
                        Ничего не найдено
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between px-5 py-3 border-t border-border text-xs text-muted-foreground">
              <span>
                Показано {pageItems.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–
                {(safePage - 1) * PAGE_SIZE + pageItems.length} из{" "}
                {filtered.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="h-8 w-8 rounded-md border border-border grid place-items-center hover:bg-accent disabled:opacity-40"
                >
                  ‹
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`h-8 w-8 rounded-md grid place-items-center ${
                        p === safePage
                          ? "border border-border bg-background font-medium"
                          : "hover:bg-accent"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="h-8 w-8 rounded-md border border-border grid place-items-center hover:bg-accent disabled:opacity-40"
                >
                  ›
                </button>
              </div>
            </div>
          </section>

          {/* Nav */}
          <div className="flex items-center justify-between pt-2">
            <Link
              href="/upload"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
            >
              <ArrowLeft className="h-4 w-4" />
              Назад к загрузке
            </Link>
            <Link
              href="/questionnaire/f-01"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Перейти к опроснику
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          </>
          )}
        </div>
      </main>

      {/* Add Modal */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Добавить функцию"
        description="Вручную добавьте функцию, которую AI не извлёк автоматически."
      >
        <FnForm
          title={formTitle}
          setTitle={setFormTitle}
          powers={formPowers}
          setPowers={setFormPowers}
          responsibility={formResp}
          setResponsibility={setFormResp}
          source={formSource}
          setSource={setFormSource}
          confidence={formConf}
          setConfidence={setFormConf}
        />
        <div className="flex items-center justify-end gap-2 pt-4">
          <button
            onClick={() => setAddOpen(false)}
            className="inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
          >
            Отмена
          </button>
          <button
            onClick={submitAdd}
            className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Добавить
          </button>
        </div>
      </Dialog>

      {/* Edit Modal */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Редактировать функцию"
        description={`ID: ${editFn?.id}`}
      >
        <FnForm
          title={formTitle}
          setTitle={setFormTitle}
          powers={formPowers}
          setPowers={setFormPowers}
          responsibility={formResp}
          setResponsibility={setFormResp}
          source={formSource}
          setSource={setFormSource}
          confidence={formConf}
          setConfidence={setFormConf}
        />
        <div className="flex items-center justify-end gap-2 pt-4">
          <button
            onClick={() => setEditOpen(false)}
            className="inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
          >
            Отмена
          </button>
          <button
            onClick={submitEdit}
            className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Сохранить
          </button>
        </div>
      </Dialog>

      {/* Delete Confirm */}
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Удалить функцию?"
        description={`Вы уверены, что хотите удалить функцию ${deleteId}? Это действие нельзя отменить.`}
        confirmText="Удалить"
        variant="danger"
      />
    </>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "muted" | "success" | "info";
}) {
  const color =
    tone === "success"
      ? "text-emerald-700"
      : tone === "info"
      ? "text-sky-700"
      : tone === "muted"
      ? "text-muted-foreground"
      : "text-foreground";
  return (
    <div className="text-right">
      <div className={`text-xl font-semibold tracking-tight ${color}`}>
        {value}
      </div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function FnForm({
  title,
  setTitle,
  powers,
  setPowers,
  responsibility,
  setResponsibility,
  source,
  setSource,
  confidence,
  setConfidence,
}: {
  title: string;
  setTitle: (v: string) => void;
  powers: string;
  setPowers: (v: string) => void;
  responsibility: string;
  setResponsibility: (v: string) => void;
  source: string;
  setSource: (v: string) => void;
  confidence: Confidence;
  setConfidence: (v: Confidence) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Название функции
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
          placeholder="Например, Согласование договоров"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Полномочия
          </label>
          <input
            value={powers}
            onChange={(e) => setPowers(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
            placeholder="Описание полномочий"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Зона ответственности
          </label>
          <input
            value={responsibility}
            onChange={(e) => setResponsibility(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
            placeholder="Описание ответственности"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Источник
          </label>
          <input
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
            placeholder="п. 3.1"
          />
        </div>
        <div>
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            Уверенность AI
          </label>
          <select
            value={confidence}
            onChange={(e) => setConfidence(e.target.value as Confidence)}
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="high">Высокая</option>
            <option value="med">Средняя</option>
            <option value="low">Низкая</option>
          </select>
        </div>
      </div>
    </div>
  );
}
