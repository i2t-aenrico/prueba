import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { AppConfig } from 'src/app/app.config';
// import { environment } from 'src/environments/environment';
import { environment } from 'src/environments/environment';
import { AuditoriaService } from '../auditoria.service';

export interface PubSubMessage {
  topic: string;
  id?: number; // correlativo del mensaje (para ACK/rehydrate)
  message: any; // payload
}

export type SocketStatus =
  | 'desconectado'
  | 'conectando'
  | 'conectado'
  | 'error';

// Claves esperadas en sessionStorage/localStorage
const KEYS = {
  TOKEN: 'TOKEN',
  USERNAME: 'USERNAME',
  USERID: 'USERID',
  USERNICK: 'USERNICK',
};

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private socket?: Socket;

  // Identidad y storage
  private _clientId = ''; // estable por usuario (usa USERID si existe)
  private storageKey = (id: string) => `ultimoId_${id}`; // último mensaje confirmado por usuario

  // Estado expuesto
  status$ = new BehaviorSubject<SocketStatus>('desconectado');
  socketId$ = new BehaviorSubject<string | null>(null);
  lastConfirmed$ = new BehaviorSubject<number>(0);
  clientId$ = new BehaviorSubject<string>('');
  messages$ = new Subject<PubSubMessage>();

  constructor(private _auditoriaService: AuditoriaService, private appConfig: AppConfig) {}

  // ===== Helpers Storage: prioriza sessionStorage y cae a localStorage =====
  private read(key: string): string | null {
    return sessionStorage.getItem(key) ?? localStorage.getItem(key);
  }
  private write(key: string, value: string) {
    try {
      sessionStorage.setItem(key, value);
    } catch {}
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
  private remove(key: string) {
    try {
      sessionStorage.removeItem(key);
    } catch {}
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  private randomId() {
    return Math.floor(Math.random() * 900000 + 100000).toString();
  }
  private clearAck(clientId: string) {
    this.remove(this.storageKey(clientId));
  }
  private loadAck(clientId: string): number {
    const raw = this.read(this.storageKey(clientId));
    const n = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(n) ? n : 0;
  }
  private saveAck(clientId: string, id: number) {
    this.write(this.storageKey(clientId), String(id));
  }

  // ===== Identidad (USERID → USERNICK/USERNAME → guardado → random) =====
  private initIdentity() {
    const userId = this.read(KEYS.USERID);
    const nickOrName = this.read(KEYS.USERNICK) ?? this.read(KEYS.USERNAME);
    const saved = this.read('clientId');
    const derived = userId || nickOrName || saved || this.randomId();

    // Si cambió de usuario, limpiamos el offset previo
    if (this._clientId && this._clientId !== derived) {
      this.clearAck(this._clientId);
    }

    this._clientId = derived;
    this.clientId$.next(derived);
    this.lastConfirmed$.next(this.loadAck(derived));
    this.write('clientId', derived);
  }

  // Permite forzar un clientId específico si quisieras
  setClientId(clientId: string) {
    if (this._clientId && this._clientId !== clientId) {
      this.clearAck(this._clientId);
    }
    this._clientId = clientId;
    this.clientId$.next(clientId);
    this.lastConfirmed$.next(this.loadAck(clientId));
    this.write('clientId', clientId);
  }

  // ===== Conexión =====
  connect(opts?: { maxBackfill?: number }) {
    if (this.socket?.connected) return;

    // Identidad + token
    this.initIdentity();
    const token = this.read(KEYS.TOKEN) || '';

    // const wsUrl = (environment as any).ws_url ?? 'http://localhost:3000';
    // const wsPath = (environment as any).ws_path ?? '/socket.io';
    // const wsMaxBackfill = (environment as any).ws_max_backfill ?? 10;
    // const forceWs = !!(environment as any).ws_force_websocket;
    // const transports = forceWs ? ['websocket'] : ['polling', 'websocket'];

    const wsUrl = this.appConfig.getConfig('ws_url') ?? 'http://localhost:3000';
    const wsPath = this.appConfig.getConfig('ws_path') ?? '/socket.io';
    const wsMaxBackfill = this.appConfig.getConfig('ws_max_backfill') ?? 10;
    const forceWs = !!this.appConfig.getConfig('ws_force_websocket');
    const transports = forceWs ? ['websocket'] : ['polling', 'websocket'];

    this.status$.next('conectando');

    const ultimoId = this.lastConfirmed$.value || 0;

    this.socket = io(wsUrl, {
      path: wsPath,
      auth: {
        clientId: this._clientId, // identidad del usuario
        token, // JWT (el server lo valida)
        ultimoId, // desde dónde rehidratar
        maxBackfill: opts?.maxBackfill ?? wsMaxBackfill, // “solo últimos N”
      },
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      transports,
    });

    // Conectado
    this.socket.on('connect', () => {
      this.status$.next('conectado');
      this.socketId$.next(this.socket?.id || null);
      try {
        this._auditoriaService.auditarSeguimiento({clientId: this.clientId,}, 'Conectado ws');
      } catch (error) {
        console.error('Error al auditar la conexión del WebSocket:', error);
      }
      
      setTimeout(() => {
        // Si tu backend requiere el evento explícito:
        this.socket?.emit('registrar-sesion', {
          clientId: this._clientId,
          token,
          ultimoId: this.lastConfirmed$.value || 0,
          maxBackfill: opts?.maxBackfill ?? wsMaxBackfill,
        });
      }, 200);
    });

    // Mensajes desde el backend
    this.socket.on('pubsub-message', (data: PubSubMessage) => {
      if (typeof data?.id === 'number') {
        const current = this.lastConfirmed$.value || 0;
        if (data.id > current) {
          this.lastConfirmed$.next(data.id);
          this.saveAck(this._clientId, data.id);
        }
        // Confirmación por mensaje (ACK)
        this.socket?.emit('ack', { messageId: data.id });
      }
      this.messages$.next(data);
    });

    // Estados
    this.socket.on('disconnect', () => {
      this.status$.next('desconectado');
      this.socketId$.next(null);
    });

    this.socket.on('connect_error', () => {
      this.status$.next('error');
    });
  }

  // ===== Control de conexión =====
  disconnect() {
    this.socket?.disconnect();
    this.status$.next('desconectado');
    this.socketId$.next(null);
  }

  reconnect() {
    this.socket?.connect();
  }

  // Llamalo cuando el usuario haga logout en tu app
  logoutCleanup() {
    this.clearAck(this._clientId);
    [KEYS.TOKEN, KEYS.USERNAME, KEYS.USERID, KEYS.USERNICK, 'clientId'].forEach(
      (k) => this.remove(k)
    );
    this.disconnect();
  }

  get clientId(): string {
    return this._clientId;
  }
}
