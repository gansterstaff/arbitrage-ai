/** Prices the user observed in Marketplace for one model (what the street really pays). */
export interface StreetPrice {
  piso?: number; // cheapest active listing seen
  rapido?: number; // price that actually rotates fast
  estancado?: number; // price where listings sit for weeks
  actualizado: number; // epoch ms
}
export type StreetPrices = Record<string, StreetPrice>;
