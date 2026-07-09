"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

type Confidence = "high" | "med" | "low";
type Status = "pending" | "assessed" | "review";

export type ExtractedFn = {
  id: string;
  title: string;
  powers: string;
  responsibility: string;
  source: string;
  confidence: Confidence;
  status: Status;
};

export type RecentUpload = {
  id: string;
  name: string;
  department: string;
  size: string;
  uploadedAt: string;
  status: "done" | "processing" | "failed";
  functions?: number;
};

export type User = {
  name: string;
  initials: string;
  role: string;
};

interface AppState {
  auth: {
    isLoggedIn: boolean;
    user: User;
  };
  uploads: RecentUpload[];
  functions: ExtractedFn[];
  answers: Record<string, Record<number, string>>;
  approvedDocs: Record<string, boolean>;
}

const defaultState: AppState = {
  auth: {
    isLoggedIn: false,
    user: { name: "Сарварбек С.", initials: "СС", role: "Комплаенс-офицер" },
  },
  uploads: [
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
  ],
  functions: [
    {
      id: "f-01",
      title: "Организация и проведение закупочных процедур",
      powers:
        "Объявление тендера, оценка предложений, подписание договорных пакетов",
      responsibility: "Выбор поставщика, формирование лотов",
      source: "п. 3.1, 3.2",
      confidence: "high",
      status: "pending",
    },
    {
      id: "f-02",
      title: "Согласование и подписание договоров с контрагентами",
      powers: "Подпись первичных документов в пределах лимита",
      responsibility: "Финансовые обязательства до 500 млн сум",
      source: "п. 3.5",
      confidence: "high",
      status: "assessed",
    },
    {
      id: "f-03",
      title: "Мониторинг исполнения договоров",
      powers: "Акты приёмки, претензионная работа",
      responsibility: "Приёмка ТМЦ и услуг",
      source: "п. 3.6, 4.1",
      confidence: "med",
      status: "pending",
    },
    {
      id: "f-04",
      title: "Ведение реестра поставщиков",
      powers: "Допуск и отстранение поставщиков",
      responsibility: "Квалификационная оценка",
      source: "п. 3.8",
      confidence: "med",
      status: "review",
    },
    {
      id: "f-05",
      title: "Распределение материально-технических ресурсов",
      powers: "Формирование лимитов, распределение между филиалами",
      responsibility: "Склад, логистика",
      source: "п. 4.3",
      confidence: "high",
      status: "pending",
    },
    {
      id: "f-06",
      title: "Проведение внутренних проверок закупок",
      powers: "Запрос документов, выводы комиссии",
      responsibility: "Контрольная функция",
      source: "п. 5.1, 5.2",
      confidence: "low",
      status: "review",
    },
    {
      id: "f-07",
      title: "Консультирование структурных подразделений",
      powers: "Разъяснения по закупочным вопросам",
      responsibility: "Методология",
      source: "п. 6.1",
      confidence: "high",
      status: "pending",
    },
  ],
  answers: {
    demo: {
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
    },
  },
  approvedDocs: {},
};

const STORAGE_KEY = "acre-state-v1";

function loadState(): AppState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

interface StoreContextValue extends AppState {
  login: () => void;
  logout: () => void;
  setUploads: (up: RecentUpload[]) => void;
  addUpload: (up: RecentUpload) => void;
  setFunctions: (fns: ExtractedFn[]) => void;
  setAnswers: (fnId: string, ans: Record<number, string>) => void;
  setApprovedDoc: (docId: string, approved: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadState();
    const hasToken = typeof window !== "undefined" && !!localStorage.getItem("acre-token");
    setState({ ...saved, auth: { ...saved.auth, isLoggedIn: hasToken } });
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const login = () =>
    setState((s) => ({ ...s, auth: { ...s.auth, isLoggedIn: true } }));

  const logout = () => {
    if (typeof window !== "undefined") localStorage.removeItem("acre-token");
    setState((s) => ({ ...s, auth: { ...s.auth, isLoggedIn: false } }));
  };

  const setUploads = (uploads: RecentUpload[]) =>
    setState((s) => ({ ...s, uploads }));

  const addUpload = (upload: RecentUpload) =>
    setState((s) => ({ ...s, uploads: [upload, ...s.uploads] }));

  const setFunctions = (functions: ExtractedFn[]) =>
    setState((s) => ({ ...s, functions }));

  const setAnswers = (fnId: string, ans: Record<number, string>) =>
    setState((s) => ({
      ...s,
      answers: { ...s.answers, [fnId]: ans },
    }));

  const setApprovedDoc = (docId: string, approved: boolean) =>
    setState((s) => ({
      ...s,
      approvedDocs: { ...s.approvedDocs, [docId]: approved },
    }));

  return (
    <StoreContext.Provider
      value={{
        ...state,
        login,
        logout,
        setUploads,
        addUpload,
        setFunctions,
        setAnswers,
        setApprovedDoc,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
