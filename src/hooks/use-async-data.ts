"use client";

import { useState, useEffect, useCallback } from "react";

export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList = []
) {
  const [state, setState] = useState<AsyncState<T>>({ status: "idle" });

  const execute = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const data = await fetcher();
      setState({ status: "success", data });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Неизвестная ошибка";
      setState({ status: "error", error: message });
    }
  }, [fetcher]);

  useEffect(() => {
    execute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { state, refetch: execute };
}
