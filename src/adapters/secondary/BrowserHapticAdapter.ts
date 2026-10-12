import type { VerdictColor } from "@/core/domain/Verdict";
import type { IHapticFeedbackPort, IPreferencesPort } from "@/core/ports/outbound";

const PATTERNS: Record<VerdictColor, number | number[]> = { VERDE: 30, AMARILLO: [20, 40, 20], ROJO: [50, 50, 50] };

export class BrowserHapticAdapter implements IHapticFeedbackPort {
  constructor(private prefs?: IPreferencesPort) {}
  pulse(color: VerdictColor) {
    if (this.prefs && !this.prefs.getSnapshot().vibracion) return;
    try {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(PATTERNS[color]);
    } catch {
      /* unsupported */
    }
  }
}
