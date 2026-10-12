import type { Operation, Preferences } from "@/core/domain/Operation";
import { defaultPreferences } from "@/core/domain/Operation";
import type { IClockPort, IOperationsRepository, IPreferencesPort } from "@/core/ports/outbound";
import { createLocalStore } from "./localStore";

export class LocalStorageOperationsAdapter implements IOperationsRepository {
  private store = createLocalStore<Operation[]>("cta.operations", () => []);
  getSnapshot = () => this.store.getSnapshot();
  getServerSnapshot = () => this.store.getServerSnapshot();
  subscribe = (cb: () => void) => this.store.subscribe(cb);
  saveAll(ops: Operation[]) {
    this.store.write(ops);
  }
}

export class LocalStoragePreferencesAdapter implements IPreferencesPort {
  private store = createLocalStore<Preferences>("cta.prefs", defaultPreferences);
  getSnapshot = () => this.store.getSnapshot();
  getServerSnapshot = () => this.store.getServerSnapshot();
  subscribe = (cb: () => void) => this.store.subscribe(cb);
  save(p: Preferences) {
    this.store.write(p);
  }
}

export class BrowserClockAdapter implements IClockPort {
  now() {
    return new Date().toISOString();
  }
  id() {
    return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random());
  }
}
