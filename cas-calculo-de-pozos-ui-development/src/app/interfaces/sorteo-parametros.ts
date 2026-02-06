export interface ParametroSpResponse {
  producto: string;
  modalidad: string;
  vap_valapu: number;
  porc_vta_nominal: number;
  porc_dist_recaudacion: number;
  porc_dist_pozos_premios: number;
  porc_dist_reserva: number;
  asegurado_minimo_1er_premio: number;
  asegurado_estimulo: number;
  de_premio: string;
  porc_dist_pozo_premio: number;
}

export interface SorteoParametros {
  producto: string;
  columnasVisuales: ColumnaVisual[];
}

// Representa una de las grandes columnas (por ej tradicional, revancha, siempre sale)
export interface ColumnaVisual {
  titulo: string;
  // Contiene los datos de las sub-columnas (2 para tradicional Q6 y 1 para el resto)
  subColumnas: ColumnaDatos[];
}

// Representa los datos de una columna final (por ej el primero o la segunda)
export interface ColumnaDatos {
  titulo?: string;
  valorApuesta: number;
  recaudacionNominal: number;
  // arancelesFondoComun: number;
  distribucionRecaudacion: number;
  distribucionPremios: number;
  distribucionReserva: number;
  premios: { nombre: string; porcentaje: number }[];
  minimosAsegurados: { nombre: string; monto: number }[];
}