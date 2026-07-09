"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Printer,
  Share2,
  Sparkles,
  FileText,
  Pencil,
  Check,
  History,
  FileSignature,
  FileCog,
  Loader2,
  X,
  CheckCircle2,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";
import { fetchDocument, updateDocument } from "@/lib/api";
import { useAsyncData } from "@/hooks/use-async-data";
import { Dialog, ConfirmDialog } from "@/components/ui/dialog";

const versions = [
  { v: "v0.3 · черновик", date: "19 апр, 16:04", author: "AI + Сарварбек С." },
  { v: "v0.2", date: "18 апр, 11:30", author: "AI" },
  { v: "v0.1", date: "17 апр, 09:15", author: "AI" },
];

const related = [
  { icon: FileSignature, title: "Проект регламента подписания", status: "готов" },
  { icon: FileText, title: "Инструкция для сотрудников", status: "готов" },
  { icon: FileCog, title: "Матрица полномочий (RACI)", status: "черновик" },
];


export default function DocumentPage() {
  const params = useParams();
  const docId = (params.docId as string) || "demo";
  const { toast } = useToast();
  const { approvedDocs, setApprovedDoc } = useStore();
  const [editing, setEditing] = useState(false);
  const [rewriting, setRewriting] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const approved = approvedDocs[docId] || false;
  const [docContent, setDocContent] = useState<{ title: string; content: string; status: string; version: string } | null>(null);

  useAsyncData(async () => {
    try {
      const doc = await fetchDocument(docId);
      setDocContent({ title: doc.title, content: doc.content, status: doc.status, version: doc.version });
      if (doc.status === 'утверждён') setApprovedDoc(docId, true);
      return doc;
    } catch {
      return null;
    }
  }, [docId]);

  const handleRewrite = () => {
    setRewriting(true);
    setTimeout(() => {
      setRewriting(false);
      toast("Документ переписан с AI — обновлён черновик", "success");
    }, 1500);
  };

  const handleApprove = async () => {
    setApprovedDoc(docId, true);
    try {
      await updateDocument(docId, { status: "утверждён" });
    } catch {}
    toast("Документ утверждён и опубликован", "success");
  };

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      toast("Документ скачан (.docx)", "success");
    }, 1000);
  };

  const handlePrint = () => {
    toast("Подготовка к печати…", "info");
    setTimeout(() => window.print(), 300);
  };

  return (
    <>
      <TopBar
        title={docContent?.title || "Проект внутреннего регламента"}
        breadcrumb={`${docId} • ${docContent?.title || "Документ"} • ${docContent?.version || "v0.3"}`}
      />
      <main className="flex-1 overflow-auto bg-muted/20">
        <div className="mx-auto w-full max-w-7xl px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Document canvas */}
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  onClick={() => {
                    setEditing((v) => !v);
                    toast(editing ? "Режим просмотра" : "Режим редактирования", "info");
                  }}
                  className={`inline-flex h-9 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors ${
                    editing
                      ? "bg-primary text-primary-foreground"
                      : "bg-foreground text-background hover:bg-foreground/90"
                  }`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {editing ? "Готово" : "Редактировать"}
                </button>
                <button
                  onClick={handleRewrite}
                  disabled={rewriting}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs hover:bg-accent disabled:opacity-60"
                >
                  {rewriting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Переписать с AI
                </button>
                <div className="h-6 w-px bg-border mx-1" />
                <button
                  onClick={() => setHistoryOpen(true)}
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-xs hover:bg-accent"
                >
                  <History className="h-3.5 w-3.5" />
                  История
                </button>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrint}
                  className="h-9 w-9 rounded-md border border-border grid place-items-center text-muted-foreground hover:bg-accent"
                  title="Печать"
                >
                  <Printer className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  className="h-9 w-9 rounded-md border border-border grid place-items-center text-muted-foreground hover:bg-accent"
                  title="Поделиться"
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {downloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Скачать .docx
                </button>
              </div>
            </div>

            {/* Document page */}
            <article
              className={`rounded-xl border border-border bg-card shadow-sm mx-auto max-w-3xl px-14 py-16 space-y-6 text-sm leading-relaxed ${
                editing ? "ring-2 ring-primary/20" : ""
              }`}
            >
              <header className="space-y-3 pb-6 border-b border-border">
                <div className="text-center space-y-1">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">
                    АО «Узтрансгаз»
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Утверждено приказом №___ от «__» ____ 2026 г.
                  </div>
                </div>
                <h1 className="text-center text-2xl font-semibold tracking-tight">
                  {docContent?.title || "Внутренний регламент подписания договоров с контрагентами"}
                </h1>
                <div className="text-center text-xs text-muted-foreground">
                  {docContent?.version || "Редакция 1.0"} • Департамент закупок
                </div>
              </header>

              <section className="space-y-3">
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {docContent?.content || "Документ в разработке. Используйте «Переписать с AI» для генерации содержания."}
                </p>
              </section>

              <footer className="pt-6 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Сгенерировано ACRE v0.1 · 19.04.2026</span>
                <span>Страница 1 из 3</span>
              </footer>
            </article>
          </div>

          {/* Side panel */}
          <aside className="space-y-4">
            {/* Meta */}
            <section className="rounded-xl border border-border bg-card p-5 space-y-4 sticky top-6">
              <div className="space-y-1">
                <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Текущая версия
                </div>
                <div className="text-sm font-semibold">
                  {approved ? `${docContent?.version || "v1.0"} · утверждён` : `${docContent?.version || "v0.3"} · черновик`}
                </div>
              </div>
              <div className="h-px bg-border" />
              <dl className="space-y-2.5 text-xs">
                <Meta label="Функция" value="f-02" />
                <Meta label="Подразделение" value="Департамент закупок" />
                <Meta label="Уровень риска" value="🔴 Высокий (9.5)" />
                <Meta label="Создано" value="17 апр, 09:15" />
                <Meta label="Обновлено" value="19 апр, 16:04" />
                <Meta label="Автор" value="AI + Сарварбек С." />
              </dl>
              <button
                onClick={() => setApproveOpen(true)}
                disabled={approved}
                className={`w-full inline-flex h-9 items-center justify-center gap-2 rounded-md text-xs font-medium transition-colors disabled:opacity-60 ${
                  approved
                    ? "bg-emerald-600 text-white"
                    : "bg-foreground text-background hover:bg-foreground/90"
                }`}
              >
                {approved ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Утверждён
                  </>
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Утвердить и опубликовать
                  </>
                )}
              </button>
            </section>

            {/* Versions */}
            <section className="rounded-xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-semibold tracking-tight flex items-center gap-2">
                <History className="h-4 w-4" />
                История версий
              </h3>
              <ul className="space-y-2">
                {versions.map((v, i) => (
                  <li
                    key={v.v}
                    className={`flex items-start gap-2 rounded-md p-2 ${
                      i === 0 ? "bg-muted" : "hover:bg-muted/40"
                    }`}
                  >
                    <span
                      className={`mt-1 h-1.5 w-1.5 rounded-full ${
                        i === 0 ? "bg-emerald-500" : "bg-muted-foreground"
                      }`}
                    />
                    <div className="text-xs leading-tight">
                      <div className="font-medium">{v.v}</div>
                      <div className="text-muted-foreground">
                        {v.date} · {v.author}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Related */}
            <section className="rounded-xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-sm font-semibold tracking-tight">
                Связанные документы
              </h3>
              <ul className="space-y-2">
                {related.map((r) => {
                  const Icon = r.icon;
                  return (
                    <li
                      key={r.title}
                      className="flex items-center gap-2.5 rounded-md p-2 hover:bg-muted/40 cursor-pointer"
                    >
                      <div className="h-8 w-8 rounded-md bg-muted grid place-items-center">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate">
                          {r.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {r.status}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <Link
              href={`/report/${docId}`}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background w-full text-sm hover:bg-accent"
            >
              <ArrowLeft className="h-4 w-4" />
              Вернуться к отчёту
            </Link>
          </aside>
        </div>
      </main>

      {/* History Dialog */}
      <Dialog
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="История версий"
        description="Все изменения документа от первого черновика до текущей версии."
      >
        <div className="space-y-3 max-h-80 overflow-auto">
          {versions.map((v, i) => (
            <div
              key={v.v}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                i === 0 ? "border-primary/30 bg-primary/5" : "border-border"
              }`}
            >
              <div className="h-8 w-8 rounded-md bg-muted grid place-items-center shrink-0 text-xs font-semibold">
                {versions.length - i}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{v.v}</div>
                <div className="text-xs text-muted-foreground">
                  {v.date} · {v.author}
                </div>
              </div>
              {i === 0 && (
                <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                  Текущая
                </span>
              )}
            </div>
          ))}
        </div>
      </Dialog>

      {/* Approve Confirm */}
      <ConfirmDialog
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        onConfirm={handleApprove}
        title="Утвердить документ?"
        description="После утверждения документ будет опубликован для всех сотрудников подразделения. Продолжить?"
        confirmText="Утвердить"
      />

      {/* Share Dialog */}
      <Dialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Поделиться документом"
      >
        <div className="space-y-3">
          <button
            onClick={() => {
              setShareOpen(false);
              toast("Ссылка скопирована", "success");
            }}
            className="w-full inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background text-sm hover:bg-accent"
          >
            <Share2 className="h-4 w-4" />
            Копировать ссылку
          </button>
          <button
            onClick={() => {
              setShareOpen(false);
              toast("Отправлено по email", "success");
            }}
            className="w-full inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background text-sm hover:bg-accent"
          >
            <FileText className="h-4 w-4" />
            Отправить по email
          </button>
        </div>
      </Dialog>
    </>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-right">{value}</dd>
    </div>
  );
}
