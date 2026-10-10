import type { ICapitalStoragePort } from "@/core/ports/outbound";

const KEY = "cta.capital";

export class LocalStorageAdapter implements ICapitalStoragePort {
  read() {
    if (typeof window === "undefined") return null;
    try {
      const v = window.localStorage.getItem(KEY);
      return v == null ? null : Number(v);
    } catch {
      return null;
    }
  }
  write(amount: number) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(KEY, String(amount));
    } catch {
      /* ignore */
    }
  }
}
