// A deal under evaluation: what the user sees on Marketplace.
export interface RiskFlags {
  pantallaRajada: boolean;
  pantallaManchada: boolean;
  tapaRajada: boolean;
  bloqueoOperadora: boolean;
  soloUnChip: boolean;
  cuentaVinculada: boolean;
}

export interface Deal {
  modeloId: string | null; // null / unknown id = "no listado"
  textoLibre?: string;
  precioPublicado: number;
  capital: number;
  flags: RiskFlags;
  color?: string;
}

export const emptyFlags = (): RiskFlags => ({
  pantallaRajada: false,
  pantallaManchada: false,
  tapaRajada: false,
  bloqueoOperadora: false,
  soloUnChip: false,
  cuentaVinculada: false,
});
