import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { ApiError } from "@/lib/lovable-api";

type State<T> = { data: T | null; loading: boolean; failed: boolean; status: number | null };

/** Loads on every visit to the screen, keeps the last answer on screen while it refreshes. */
export function useLoad<T>(load: () => Promise<T>, key: string = "") {
  const [state, setState] = useState<State<T>>({ data: null, loading: true, failed: false, status: null });
  const latest = useRef(load);
  latest.current = load;

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await latest.current();
      setState({ data, loading: false, failed: false, status: null });
    } catch (error) {
      setState((s) => ({
        ...s,
        loading: false,
        failed: true,
        status: error instanceof ApiError ? error.status : null,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const setData = useCallback((data: T) => setState({ data, loading: false, failed: false, status: null }), []);
  return { ...state, reload, setData };
}

/** The sentence a failed action shows: the service's own words when it answered, a plain one otherwise. */
export function failureText(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.message) return error.message;
  return fallback;
}
