"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Sparkles,
  FileText,
  FileSignature,
  ClipboardCheck,
  Share2,
  Download,
  AlertTriangle,
  CheckCircle2,
  Gauge,
  Loader2,
  Copy,
  Mail,
  Link as LinkIcon,
  X,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";
import { calculateScore } from "@/lib/questionnaire-data";
import { fetchReport, saveReport, exportReportUrl } from "@/lib/api";
import { useAsyncData } from "@/hooks/use-async-data";
import { Dialog } from "@/components/ui/dialog";

const defaultAnswers = {
  1: "qisman",
  2: "ha",
  3: "ha",
  4: "yoq",
  5: "ha",
  6: "ha",
  7: "ha_nazorat_ostida",
  8: "ikki",
  9: "ha",
  10: "ha",
  11: "yoq",
  12: "yoq",
};

const triggers = [
  { label: "Наличие субъективного сравнения кандидатов", weight: "+1" },
  { label: "Прямой неконтролируемый контакт с контрагентами", weight: "+1" },
  { label: "Подписание договоров как результат функции", weight: "+1" },
  { label: "Распределение финансовых/МТ ресурсов", weight: "+1" },
  { label: "Единоличное принятие решения", weight: "+1" },
  { label: "Является контрольной функцией", weight: "+1" },
  { label: "Частичная автоматизация", weight: "+0.5" },
];

const recs = [
  {
    title: "Разделение полномочий (segregation of duties)",
    detail:
      "Разнести инициирование, согласование и подписание договоров между разными ролями. Запретить подписание по доверенности от инициатора.",
  },
  {
    title: "Второй контур контроля",
    detail:
      "Ввести обязательное визирование ответственным за комплаенс при сумме свыше 500 млн сум.",
  },
  {
    title: "Автоматизация рутинных шагов",
    detail:
      "Подключить e-doc/ERP для автоматического формирования спецификаций и блокировки отклонений от шаблона.",
  },
  {
    title: "Чек-лист предварительной оценки контрагента",
    detail:
      "AML-скрининг, проверка бенефициаров и аффилированных лиц через открытые реестры перед согласованием.",
  },
];

const documents = [
  {
    icon: FileSignature,
    title: "Проект внутреннего регламента",
    desc: "Регламент подписания договоров с контрагентами — черновик готов",
    cta: "Открыть черновик",
  },
  {
    icon: ClipboardCheck,
    title: "Чек-лист проверки контрагента",
    desc: "15 пунктов AML + аффилиация (шаблон готов к генерации)",
    cta: "Сгенерировать",
  },
  {
    icon: FileText,
    title: "Инструкция для сотрудников",
    desc: "Пошаговая инструкция с разделением ролей",
    cta: "Сгенерировать",
  },
];


export default function ReportPage() {
  const params = useParams();
  const fnId = (params.fnId as string) || "demo";
  const { toast } = useToast();
  const { answers: storeAnswers } = useStore();
  const answers = storeAnswers[fnId] || defaultAnswers;
  const calculatedScore = calculateScore(answers);
  const calculatedLevel = calculatedScore >= 8 ? "Высокий" : calculatedScore >= 4 ? "Средний" : "Низкий";

  const [score, setScore] = useState(calculatedScore);
  const [level, setLevel] = useState(calculatedLevel);
  const [levelColor, setLevelColor] = useState(
    calculatedScore >= 8
      ? { text: "text-red-700", bg: "bg-red-50", border: "border-red-200", dot: "bg-red-500" }
      : calculatedScore >= 4
      ? { text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", dot: "bg-amber-500" }
      : { text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", dot: "bg-emerald-500" }
  );

  useAsyncData(async () => {
    try {
      const rep = await fetchReport(fnId);
      if (rep.score > 0) {
        setScore(rep.score);
        setLevel(rep.level);
        const s = rep.score;
        setLevelColor(
          s >= 8
            ? { text: "text-red-700", bg: "bg-red-50", border: "border-red-200", dot: "bg-red-500" }
            : s >= 4
            ? { text: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", dot: "bg-amber-500" }
            : { text: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", dot: "bg-emerald-500" }
        );
      } else {
        await saveReport(fnId, { score: calculatedScore, level: calculatedLevel });
      }
      return rep;
    } catch {
      return null;
    }
  }, [fnId]);
  const [shareOpen, setShareOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExportPDF = () => {
    setExporting(true);
    window.location.href = exportReportUrl(fnId);
    setTimeout(() => {
      setExporting(false);
      toast("Отчёт скачан (.html)", "success");
    }, 800);
  };

  const handleShare = (method: string) => {
    setShareOpen(false);
    toast(`Отчёт отправлен: ${method}`, "success");
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast("Ссылка скопирована в буфер обмена", "success");
  };

  return (
    <>
      <TopBar
        title="Отчёт о коррупционном риске"
        breadcrumb={`Шаг 4 из 4 • ${fnId} — Согласование и подписание договоров с контрагентами`}
      />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 space-y-6">
          {/* Hero: score + level + actions */}
          <section
            className={`rounded-2xl border ${levelColor.border} ${levelColor.bg} p-6`}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                {/* Gauge */}
                <div className="relative h-28 w-28 shrink-0">
                  <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.15"
                      strokeWidth="10"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(score / 12) * 326.7} 326.7`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-semibold tracking-tight">
                      {score}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      из 12
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${levelColor.dot}`}
                    />
                    <span
                      className={`text-xs font-medium uppercase tracking-wide ${levelColor.text}`}
                    >
                      {level} риск
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight max-w-2xl">
                    Согласование и подписание договоров с контрагентами
                  </h2>
                  <p className="text-sm text-muted-foreground max-w-2xl">
                    11 из 12 критериев опросника дают положительные триггеры.
                    Функция критична для финансовых потоков подразделения и
                    требует немедленных компенсирующих мер.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShareOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
                >
                  <Share2 className="h-4 w-4" />
                  Поделиться
                </button>
                <button
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {exporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Экспорт PDF
                </button>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
            {/* Left column */}
            <div className="space-y-6">
              {/* Triggers */}
              <section className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-tight flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    Что дало риск ({triggers.length} триггеров)
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    Источник: 12-вопросный чек-лист
                  </span>
                </div>
                <ul className="divide-y divide-border">
                  {triggers.map((t) => (
                    <li
                      key={t.label}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
                        {t.label}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">
                        {t.weight}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Recommendations */}
              <section className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-tight flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    AI-рекомендации
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    Для уровня «{level}»
                  </span>
                </div>
                <ol className="space-y-3">
                  {recs.map((r, i) => (
                    <li
                      key={r.title}
                      className="flex gap-3 rounded-lg border border-border bg-background p-4"
                    >
                      <div className="h-7 w-7 shrink-0 rounded-md bg-muted text-xs font-semibold grid place-items-center">
                        {i + 1}
                      </div>
                      <div className="space-y-1">
                        <div className="text-sm font-semibold">{r.title}</div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {r.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Generated documents */}
              <section className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold tracking-tight">
                    Генерация документов
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    AI составит проект под вашу функцию
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {documents.map((d) => {
                    const Icon = d.icon;
                    return (
                      <div
                        key={d.title}
                        className="rounded-lg border border-border bg-background p-4 flex flex-col gap-3"
                      >
                        <div className="h-9 w-9 rounded-md bg-muted grid place-items-center">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm font-semibold">
                            {d.title}
                          </div>
                          <p className="text-xs text-muted-foreground leading-snug">
                            {d.desc}
                          </p>
                        </div>
                        <Link
                          href={`/documents/${fnId}`}
                          className="mt-auto inline-flex h-9 items-center justify-center gap-2 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                        >
                          {d.cta}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Right column */}
            <aside className="space-y-4">
              <section className="rounded-xl border border-border bg-card p-5 space-y-4">
                <h3 className="text-sm font-semibold tracking-tight flex items-center gap-2">
                  <Gauge className="h-4 w-4" />
                  Разбивка баллов
                </h3>
                <div className="space-y-2.5">
                  <ScoreBar label="Автоматизация" value={0.5} max={1} />
                  <ScoreBar label="Регулирование" value={0} max={1} />
                  <ScoreBar label="Контроль" value={1} max={1} />
                  <ScoreBar label="Выдача разрешений" value={0} max={1} />
                  <ScoreBar label="Согласование" value={1} max={1} />
                  <ScoreBar label="Договорная работа" value={1} max={1} />
                  <ScoreBar label="Внешние контакты" value={0.5} max={1} />
                  <ScoreBar label="Единоличное решение" value={1} max={1} />
                  <ScoreBar label="Субъективная оценка" value={1} max={1} />
                  <ScoreBar label="Распределение ресурсов" value={1} max={1} />
                  <ScoreBar label="История инцидентов" value={0} max={1} />
                  <ScoreBar label="Сигналы о коррупции" value={0} max={1} />
                </div>
              </section>

              <section
                className={`rounded-xl border ${levelColor.border} ${levelColor.bg} p-5 space-y-3`}
              >
                <h3
                  className={`text-sm font-semibold tracking-tight flex items-center gap-2 ${levelColor.text}`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Рекомендованный трек
                </h3>
                <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
                  <li>• Внутренний регламент — обязательно</li>
                  <li>• Segregation of duties — обязательно</li>
                  <li>• 2-й контур контроля — обязательно</li>
                  <li>• Автоматизация — приоритет</li>
                </ul>
              </section>

              <div className="flex flex-col gap-2">
                <Link
                  href={`/questionnaire/${fnId}`}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Изменить ответы
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-foreground/90"
                >
                  Смотреть дашборд
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Share Dialog */}
      <Dialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Поделиться отчётом"
        description="Отправьте ссылку или экспортируйте для коллег."
      >
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
            <input
              readOnly
              value={typeof window !== "undefined" ? window.location.href : ""}
              className="flex-1 bg-transparent text-xs text-muted-foreground outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs hover:bg-accent"
            >
              <Copy className="h-3.5 w-3.5" />
              Копировать
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleShare("Email")}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background text-sm hover:bg-accent"
            >
              <Mail className="h-4 w-4" />
              Email
            </button>
            <button
              onClick={() => handleShare("Ссылка")}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background text-sm hover:bg-accent"
            >
              <LinkIcon className="h-4 w-4" />
              Ссылка
            </button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function ScoreBar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const pct = (value / max) * 100;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono">
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-foreground"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
