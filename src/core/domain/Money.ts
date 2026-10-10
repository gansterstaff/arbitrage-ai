// Value object for Peruvian soles. Integer-safe arithmetic, es-PE formatting.
export class Money {
  private constructor(readonly amount: number) {}
  static of(n: number) {
    return new Money(Math.round(Number.isFinite(n) ? n : 0));
  }
  minus(n: number | Money) {
    return Money.of(this.amount - (typeof n === "number" ? n : n.amount));
  }
  plus(n: number | Money) {
    return Money.of(this.amount + (typeof n === "number" ? n : n.amount));
  }
  min(n: number | Money) {
    return Money.of(Math.min(this.amount, typeof n === "number" ? n : n.amount));
  }
  format() {
    return formatSoles(this.amount);
  }
}

export const formatSoles = (n: number) =>
  "S/ " + new Intl.NumberFormat("es-PE", { maximumFractionDigits: 0 }).format(Math.round(n));
