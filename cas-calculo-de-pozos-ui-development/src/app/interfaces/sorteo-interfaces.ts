// src/app/interfaces/sorteo.interfaces.ts
export interface PubSubMessage {
  topic: string; // ej: 'sorteo_inicio' | 'caratulas_recibidas' | ...
  id?: number;
  message?: any;
}