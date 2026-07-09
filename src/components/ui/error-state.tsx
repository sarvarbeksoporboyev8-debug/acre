import { AlertTriangle, RefreshCw } from "lucide-react";

export function ErrorState({
  title = "Ошибка загрузки",
  description = "Не удалось получить данные. Попробуйте ещё раз.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <AlertTriangle className="h-8 w-8 text-red-600 mb-3" />
      <h3 className="text-sm font-semibold text-red-800">{title}</h3>
      <p className="text-xs text-red-700 mt-1 max-w-xs">{description}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-xs font-medium text-red-700 hover:bg-red-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Повторить
        </button>
      )}
    </div>
  );
}
