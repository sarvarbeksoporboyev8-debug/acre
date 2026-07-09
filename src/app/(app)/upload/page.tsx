"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import {
  UploadCloud,
  FileText,
  ArrowRight,
  Clock,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Sparkles,
  ListChecks,
  FileWarning,
  X,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";
import { fetchUploads, createUpload, updateUpload } from "@/lib/api";
import { useAsyncData } from "@/hooks/use-async-data";

type RecentUpload = {
  id: string;
  name: string;
  department: string;
  size: string;
  uploadedAt: string;
  status: "done" | "processing" | "failed";
  functions?: number;
};

const recentInitial: RecentUpload[] = [
  {
    id: "1",
    name: "Положение_Департамент_закупок_2026.docx",
    department: "Департамент закупок",
    size: "248 КБ",
    uploadedAt: "Сегодня, 14:32",
    status: "done",
    functions: 17,
  },
  {
    id: "2",
    name: "HR_регламент_v4.pdf",
    department: "Управление персоналом",
    size: "1.2 МБ",
    uploadedAt: "Сегодня, 10:15",
    status: "processing",
  },
  {
    id: "3",
    name: "Положение_ИТ_подразделение.docx",
    department: "ИТ-блок",
    size: "318 КБ",
    uploadedAt: "Вчера, 17:48",
    status: "done",
    functions: 12,
  },
  {
    id: "4",
    name: "Договорной_отдел_old.doc",
    department: "Правовое управление",
    size: "96 КБ",
    uploadedAt: "15 апр, 09:22",
    status: "failed",
  },
];

const statusConfig = {
  done: {
    icon: CheckCircle2,
    label: "Готово",
    className: "text-emerald-600 bg-emerald-50 border-emerald-200",
  },
  processing: {
    icon: Loader2,
    label: "Обработка",
    className: "text-amber-600 bg-amber-50 border-amber-200",
  },
  failed: {
    icon: AlertTriangle,
    label: "Ошибка",
    className: "text-red-600 bg-red-50 border-red-200",
  },
} as const;

export default function UploadPage() {
  const { toast } = useToast();
  const { uploads, setUploads, addUpload } = useStore();
  const { state: loadState, refetch } = useAsyncData(async () => {
    const data = await fetchUploads();
    const mapped = data.map((u) => ({ ...u, id: String(u.id) }));
    setUploads(mapped);
    return mapped;
  });
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [dept, setDept] = useState("");
  const [org, setOrg] = useState("");
  const [edition, setEdition] = useState("");
  const [officer, setOfficer] = useState("");

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      if (validateFile(dropped)) {
        setFile(dropped);
      }
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (validateFile(selected)) {
        setFile(selected);
      }
    }
  };

  const validateFile = (f: File): boolean => {
    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const validExts = [".pdf", ".doc", ".docx"];
    const isValidType = validTypes.includes(f.type);
    const isValidExt = validExts.some((ext) =>
      f.name.toLowerCase().endsWith(ext)
    );
    const isValidSize = f.size <= 20 * 1024 * 1024;

    if (!isValidType && !isValidExt) {
      toast("Неподдерживаемый формат файла. Используйте .docx, .pdf или .doc", "error");
      return false;
    }
    if (!isValidSize) {
      toast("Файл превышает 20 МБ", "error");
      return false;
    }
    return true;
  };

  const handleExtract = async () => {
    if (!file) {
      toast("Сначала выберите файл положения", "warning");
      return;
    }
    if (!dept.trim()) {
      toast("Укажите подразделение", "warning");
      return;
    }
    setExtracting(true);
    await new Promise((res) => setTimeout(res, 1500));
    setExtracting(false);
    toast("Функции извлечены — 17 найдено", "success");
    if (file) {
      try {
        const up = await createUpload({
          name: file.name,
          department: dept || "Не указано",
          organization: org,
          edition,
          officer,
          size: `${(file.size / 1024).toFixed(0)} КБ`,
        });
        // Simulate AI extraction delay then mark done
        setTimeout(async () => {
          try {
            await updateUpload(up.id, { status: "done", functions_count: 17 });
          } catch {}
        }, 2000);
        addUpload({
          id: String(up.id),
          name: file.name,
          department: dept || "Не указано",
          size: `${(file.size / 1024).toFixed(0)} КБ`,
          uploadedAt: "Только что",
          status: "processing",
          functions: 0,
        });
      } catch (e) {
        toast("Ошибка сохранения загрузки", "error");
      }
    }
  };

  return (
    <>
      <TopBar
        title="Загрузка положения подразделения"
        breadcrumb="Шаг 1 из 4 • Источник данных"
      />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-8">
          <section className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
            {/* Dropzone */}
            <div className="flex flex-col gap-6">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`rounded-xl border border-dashed p-10 flex flex-col items-center justify-center text-center gap-4 transition-colors min-h-[320px] ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-foreground/40"
                }`}
              >
                <div className="h-14 w-14 rounded-full bg-muted grid place-items-center">
                  <UploadCloud className="h-7 w-7 text-muted-foreground" />
                </div>
                <div className="space-y-1.5 max-w-md">
                  <h2 className="text-lg font-semibold tracking-tight">
                    {file ? "Файл выбран" : "Перетащите файл положения сюда"}
                  </h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {file
                      ? `${file.name} • ${(file.size / 1024).toFixed(1)} КБ`
                      : "AI извлечёт функции, полномочия и зоны ответственности для дальнейшей оценки рисков по 12 критериям."}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <label className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 cursor-pointer">
                    <FileText className="h-4 w-4" />
                    {file ? "Выбрать другой" : "Выбрать файл"}
                    <input
                      type="file"
                      accept=".docx,.pdf,.doc"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                  {file && (
                    <button
                      onClick={() => setFile(null)}
                      className="inline-flex h-9 items-center gap-1 rounded-md border border-border px-3 text-sm hover:bg-accent"
                    >
                      <X className="h-3.5 w-3.5" />
                      Убрать
                    </button>
                  )}
                  {!file && (
                    <span className="text-xs text-muted-foreground">
                      или перетащите сюда
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-[11px] text-muted-foreground">
                  <span className="rounded-full bg-muted px-2.5 py-1">.docx</span>
                  <span className="rounded-full bg-muted px-2.5 py-1">.pdf</span>
                  <span className="rounded-full bg-muted px-2.5 py-1">.doc</span>
                  <span>•</span>
                  <span>до 20 МБ</span>
                </div>
              </div>

              {/* Метаданные ввода */}
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="text-sm font-semibold tracking-tight mb-4">
                  Метаданные документа
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Подразделение"
                    placeholder="Департамент закупок"
                    value={dept}
                    onChange={setDept}
                  />
                  <Field
                    label="Организация"
                    placeholder="АО «Узтрансгаз»"
                    value={org}
                    onChange={setOrg}
                  />
                  <Field
                    label="Редакция положения"
                    placeholder="Редакция №4 от 01.02.2026"
                    value={edition}
                    onChange={setEdition}
                  />
                  <Field
                    label="Ответственный комплаенс-офицер"
                    placeholder="Соропбоев С."
                    value={officer}
                    onChange={setOfficer}
                  />
                </div>
                <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t border-border">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5" />
                    Модель: NLP-движок ACRE v0.1
                  </div>
                  <button
                    onClick={handleExtract}
                    disabled={extracting}
                    className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                  >
                    {extracting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        Извлечь функции
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Recent uploads */}
            <RecentUploads />
          </section>

          {/* Pipeline */}
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-semibold tracking-tight">
                  Как работает оценка
                </h3>
                <p className="text-xs text-muted-foreground">
                  Четыре шага от загрузки положения до пакета внутренних
                  документов.
                </p>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Соответствует ПП-270
              </span>
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Step
                n={1}
                active
                icon={UploadCloud}
                title="Загрузка"
                desc="Положение подразделения (.docx / .pdf)"
              />
              <Step
                n={2}
                icon={Sparkles}
                title="AI-извлечение"
                desc="Функции, полномочия, зоны ответственности"
              />
              <Step
                n={3}
                icon={ListChecks}
                title="Опросник"
                desc="12 вопросов по каждой функции"
              />
              <Step
                n={4}
                icon={FileWarning}
                title="Отчёт + документы"
                desc="Риск-скор, рекомендации, шаблоны"
              />
            </ol>
          </section>
        </div>
      </main>
    </>
  );
}

function RecentUploads() {
  const { uploads, setUploads } = useStore();
  const { state, refetch } = useAsyncData(async () => {
    const data = await fetchUploads();
    const mapped = data.map((u) => ({ ...u, id: String(u.id) }));
    setUploads(mapped);
    return mapped;
  });

  return (
    <aside className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-tight">
          Недавние загрузки
        </h3>
        <button
          onClick={() => {}}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Все
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {uploads.map((item) => {
          const s = statusConfig[item.status];
          const Icon = s.icon;
          return (
            <Link
              key={item.id}
              href="/functions"
              className="group rounded-lg border border-border bg-card p-3.5 hover:border-foreground/30 hover:shadow-sm transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-md bg-muted grid place-items-center shrink-0">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium truncate">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {item.department}
                  </div>
                  <div className="flex items-center gap-2 pt-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] ${s.className}`}
                    >
                      <Icon
                        className={`h-3 w-3 ${
                          item.status === "processing" ? "animate-spin" : ""
                        }`}
                      />
                      {s.label}
                    </span>
                    {item.functions !== undefined && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                        <ListChecks className="h-3 w-3" />
                        {item.functions} функций
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-border text-[10px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {item.uploadedAt}
                </span>
                <span>{item.size}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring/40"
      />
    </label>
  );
}

function Step({
  n,
  icon: Icon,
  title,
  desc,
  active,
}: {
  n: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  active?: boolean;
}) {
  return (
    <li
      className={`rounded-lg border p-4 flex flex-col gap-2 ${
        active
          ? "border-foreground/30 bg-muted/40"
          : "border-border bg-background"
      }`}
    >
      <div className="flex items-center justify-between">
        <div
          className={`h-8 w-8 rounded-md grid place-items-center ${
            active
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <span className="text-[11px] font-medium text-muted-foreground">
          Шаг {n}
        </span>
      </div>
      <div className="space-y-0.5">
        <div className="text-sm font-semibold tracking-tight">{title}</div>
        <div className="text-[11px] text-muted-foreground leading-snug">
          {desc}
        </div>
      </div>
    </li>
  );
}
