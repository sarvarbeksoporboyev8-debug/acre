"use client";

import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-background p-6 text-center">
      <div className="h-16 w-16 rounded-2xl bg-muted grid place-items-center mb-6">
        <FileQuestion className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="text-3xl font-semibold tracking-tight mb-2">
        Страница не найдена
      </h1>
      <p className="text-sm text-muted-foreground max-w-sm mb-8 leading-relaxed">
        Запрашиваемая страница не существует или была перемещена. Проверьте
        адрес или вернитесь назад.
      </p>
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          На дашборд
        </Link>
        <button
          onClick={() => history.back()}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-5 text-sm hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Назад
        </button>
      </div>
    </div>
  );
}
