"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Day of week on the client (0–6), -1 during SSR. Hydration-safe. */
export function useToday() {
  return useSyncExternalStore(
    noop,
    () => new Date().getDay(),
    () => -1,
  );
}

/** ISO yyyy-mm-dd for today on the client, "" on the server. */
export function useTodayISO() {
  return useSyncExternalStore(
    noop,
    () => {
      const d = new Date();
      const tz = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - tz).toISOString().slice(0, 10);
    },
    () => "",
  );
}
