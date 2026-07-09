"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  Info,
  Sparkles,
  Save,
  FileText,
  Loader2,
} from "lucide-react";
import { TopBar } from "@/components/app/top-bar";
import { useToast } from "@/components/providers/toast-provider";
import { useStore } from "@/components/providers/store-provider";

import { questions as questionsData, calculateScore } from "@/lib/questionnaire-data";
import { fetchQuestionnaire, saveQuestionnaire } from "@/lib/api";
import { useAsyncData } from "@/hooks/use-async-data";


export default function QuestionnairePage() {
  const params = useParams();
  const fnId = (params.fnId as string) || "demo";
  const { toast } = useToast();
  const { answers: storeAnswers, setAnswers: saveAnswers } = useStore();
  const [answers, setAnswers] = useState<Record<number, string>>(storeAnswers[fnId] || {});
  const [apiLoaded, setApiLoaded] = useState(false);

  const { state: loadState } = useAsyncData(async () => {
    try {
      const data = await fetchQuestionnaire(fnId);
      const mapped: Record<number, string> = {};
      for (const [k, v] of Object.entries(data)) {
        mapped[parseInt(k)] = v.value;
      }
      if (Object.keys(mapped).length > 0) {
        setAnswers(mapped);
        saveAnswers(fnId, mapped);
      } else if (!storeAnswers[fnId]) {
        const defaults = {
          1: "qisman", 2: "ha", 3: "ha", 4: "yoq", 5: "ha", 6: "ha",
          7: "ha_nazorat_ostida", 8: "ikki", 9: "ha", 10: "ha", 11: "yoq", 12: "yoq",
        };
        setAnswers(defaults);
        saveAnswers(fnId, defaults);
      }
      setApiLoaded(true);
      return data;
    } catch {
      setApiLoaded(true);
      return null;
    }
  }, [fnId]);
  const [saving, setSaving] = useState(false);

  const setAnswer = (qN: number, value: string) => {
    const next = { ...answers, [qN]: value };
    setAnswers(next);
    saveAnswers(fnId, next);
  };

  const answeredCount = useMemo(
    () => questionsData.filter((q) => answers[q.n]).length,
    [answers]
  );

  const score = useMemo(() => calculateScore(answers), [answers]);

  const roundedScore = Math.round(score * 10) / 10;
  const level =
    roundedScore >= 8 ? "Высокий" : roundedScore >= 4 ? "Средний" : "Низкий";
  const levelTone =
    roundedScore >= 8
      ? "bg-red-50 text-red-700 border-red-200"
      : roundedScore >= 4
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-emerald-50 text-emerald-700 border-emerald-200";

  const handleSaveDraft = async () => {
    setSaving(true);
    saveAnswers(fnId, answers);
    try {
      const payload: Record<number, { value: string; weight: number }> = {};
      for (const q of questionsData) {
        const sel = q.options.find((o) => o.value === answers[q.n]);
        payload[q.n] = { value: answers[q.n] || "", weight: sel?.weight ?? 0 };
      }
      await saveQuestionnaire(fnId, payload);
      toast("Черновик сохранён", "success");
    } catch {
      toast("Сохранено локально", "info");
    }
    setSaving(false);
  };

  return (
    <>
      <TopBar
        title="Опросник по рискам — 12 вопросов"
        breadcrumb={`Шаг 3 из 4 • Функция ${fnId} — Согласование и подписание договоров`}
      />
      <main className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-6xl px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
          {/* Left — questions */}
          <div className="space-y-6">
            {/* Progress */}
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Прогресс</span>
                  <span className="text-muted-foreground">
                    {answeredCount} из {questionsData.length}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  Язык опросника: O'zbek (lotin)
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{
                    width: `${(answeredCount / questionsData.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {/* Questions */}
            <ol className="space-y-4">
              {questionsData.map((q) => (
                <li
                  key={q.n}
                  className="rounded-xl border border-border bg-card p-5 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-7 w-7 shrink-0 rounded-md bg-muted text-xs font-semibold grid place-items-center">
                      {q.n}
                    </div>
                    <div className="flex-1 pt-1 text-sm leading-relaxed">
                      {q.text}
                    </div>
                  </div>
                  <div className="pl-10 flex flex-wrap gap-2">
                    {q.options.map((o) => {
                      const active = answers[q.n] === o.value;
                      return (
                        <label
                          key={o.value}
                          className={`cursor-pointer inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                            active
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-background hover:bg-accent"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q${q.n}`}
                            checked={active}
                            onChange={() => setAnswer(q.n, o.value)}
                            className="sr-only"
                          />
                          <span className="font-medium">{o.label}</span>
                          <span
                            className={`text-[10px] ${
                              active ? "opacity-70" : "text-muted-foreground"
                            }`}
                          >
                            +{o.weight}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>

            {/* Nav */}
            <div className="flex items-center justify-between pt-2">
              <Link
                href="/functions"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm hover:bg-accent"
              >
                <ArrowLeft className="h-4 w-4" />
                К списку функций
              </Link>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSaveDraft}
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-sm hover:bg-accent disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Сохранить черновик
                </button>
                <Link
                  href={`/report/${fnId}`}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Рассчитать риск
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right — score + context */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-5 space-y-4 sticky top-6">
              <div className="text-xs uppercase tracking-wide text-muted-foreground">
                Предварительный риск-скор
              </div>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-semibold tracking-tight">
                  {roundedScore}
                </span>
                <span className="text-sm text-muted-foreground pb-2">/ 12</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${levelTone}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {level} риск
              </span>
              <div className="pt-3 border-t border-border text-xs text-muted-foreground leading-relaxed space-y-2">
                <div className="flex items-center justify-between">
                  <span>Низкий</span>
                  <span>0–3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Средний</span>
                  <span>4–7</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Высокий</span>
                  <span>8–12</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-3 text-xs">
              <div className="flex items-center gap-2 font-medium text-sm">
                <Sparkles className="h-4 w-4" />
                AI-подсказка
              </div>
              <p className="text-muted-foreground leading-relaxed">
                В {Math.round(roundedScore)} из 12 пунктов обнаружены триггеры
                риска: наличие субъективной оценки, прямой контакт с
                контрагентами, распределение финансовых ресурсов. Рекомендуется
                разделение полномочий и второй контур контроля.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-medium text-sm">
                <FileText className="h-4 w-4" />
                Источник функции
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Положение_Департамент_закупок_2026.docx, п. 3.5 — раздел о
                договорной работе.
              </p>
              <button
                onClick={() =>
                  toast("Первоисточник открывается в новой вкладке", "info")
                }
                className="inline-flex items-center gap-1 text-foreground hover:underline"
              >
                <Info className="h-3 w-3" />
                Открыть первоисточник
              </button>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
