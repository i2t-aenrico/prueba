export interface Pozos {
      producto: string;
  nrosorteo: number;
  fechaSorteo: string;
  horaSorteo: string;
  sorteoN1: number;
  apuestas: number;
  apuestas_n_mas1: number | null;
  apuestas_n_mas2: number | null;
  asegurado: number;
  base_sorteo_mas_2: number;
  cant_ganadores: number | null;
  cifras_a_redondear: number;
  de_premio: string;
  dec_sorteo: number;
  idpremio: number;
  inc_sorteo_mas_2: number;
  modalidad: string;
  noventaporciento_inc_sorteo_mas_1: number;
  orden_modalidad: number;
  orden_premio: string;
  porc_dist_pozo_premio: number;
  porc_dist_pozos_premios: number;
  porc_dist_recaudacion: number;
  porc_vta_nominal: number;
  resto_sorteo: number;
  valor_apuesta_parcial: number;
}
