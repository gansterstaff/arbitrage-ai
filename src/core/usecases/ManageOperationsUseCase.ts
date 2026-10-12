import type { Deal } from "../domain/Deal";
import type { Operation } from "../domain/Operation";
import type { Verdict } from "../domain/Verdict";
import { StatsPolicy } from "../domain/policies/StatsPolicy";
import type { IOperationsUseCase } from "../ports/inbound/IOperationsUseCase";
import type { ICapitalUseCase } from "../ports/inbound/ICapitalUseCase";
import type { IClockPort, IOperationsRepository, IPreferencesPort } from "../ports/outbound";

export class ManageOperationsUseCase implements IOperationsUseCase {
  constructor(
    private repo: IOperationsRepository,
    private capital: ICapitalUseCase,
    private prefs: IPreferencesPort,
    private clock: IClockPort,
  ) {}

  list() {
    return this.repo.getSnapshot();
  }

  private patch(id: string, fn: (o: Operation) => Operation) {
    this.repo.saveAll(this.list().map((o) => (o.id === id ? fn(o) : o)));
  }
  private auto() {
    return this.prefs.getSnapshot().capitalAutomatico;
  }

  logEvaluation(deal: Deal, v: Verdict, modeloNombre: string, ventaObjetivo?: number) {
    const op: Operation = {
      id: this.clock.id(),
      creadoEn: this.clock.now(),
      modeloId: deal.modeloId,
      modeloNombre,
      precioPublicado: deal.precioPublicado,
      veredicto: v.color,
      estado: "evaluado",
      ...(v.ofertaInicial != null ? { ofertaSugerida: v.ofertaInicial } : {}),
      ...(v.techoCompra != null ? { techo: v.techoCompra } : {}),
      ...(ventaObjetivo != null ? { ventaObjetivo } : {}),
    };
    this.repo.saveAll([op, ...this.list()]);
    return op;
  }

  markBought(id: string, precioCompra: number) {
    const prev = this.list().find((o) => o.id === id);
    if (!prev || !(precioCompra > 0)) return;
    const refund = prev.estado === "en_stock" ? prev.precioCompra ?? 0 : 0;
    this.patch(id, (o) => ({ ...o, estado: "en_stock", precioCompra, compradoEn: o.compradoEn ?? this.clock.now() }));
    if (this.auto()) this.capital.adjust(refund - precioCompra);
  }

  markSold(id: string, precioVenta: number) {
    const prev = this.list().find((o) => o.id === id);
    if (!prev || prev.precioCompra == null || !(precioVenta > 0)) return;
    const already = prev.estado === "vendido" ? prev.precioVenta ?? 0 : 0;
    this.patch(id, (o) => ({ ...o, estado: "vendido", precioVenta, vendidoEn: this.clock.now() }));
    if (this.auto()) this.capital.adjust(precioVenta - already);
  }

  discard(id: string) {
    this.patch(id, (o) => ({ ...o, estado: "descartado" }));
  }

  update(id: string, patch: Partial<Operation>) {
    this.patch(id, (o) => ({ ...o, ...patch, id: o.id }));
  }

  remove(id: string) {
    this.repo.saveAll(this.list().filter((o) => o.id !== id));
  }

  stats() {
    return StatsPolicy.compute(this.list());
  }

  exportCsv() {
    return StatsPolicy.toCsv(this.list());
  }
}
