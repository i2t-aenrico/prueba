import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { WebSocketService } from 'src/app/services/ws/websocket.service';
import { PubSubMessage } from 'src/app/interfaces/sorteo-interfaces';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';
import { ExtraccionService } from 'src/app/services/extraccion/extraccion.service';
import { AuditoriaService } from 'src/app/services/auditoria.service';

export interface ExtraccionResultado {
  cant_aciertos: number;
  cant_ganadores: number;
  fecha: string;
  importe_pozo: number;
  importe_premio: number;
  modalidad: string;
  orden: string;
  pozo_estimado: number;
  premio: string;
  requiere_aciertos: string;
  sorteo: string;
}
interface SorteoHeader {
  nroSorteo: number | string;
  juegoNombre: string;
  fecha?: Date | string;
  horaInicio?: Date | string;
  horaInicioTxt?: string;
}

interface ResultadoItem {
  modalidad: string;
  numeros: Array<string | number>; // Usamos índice 0=1º, 1=2º, 2=3º
  adicionales?: Array<string | number>; // Importe por columna (mismo índice)
  ganadores?: number;
  ganadoresPorPremio?: number[];
  premioUnitario?: number;
  premioTotal?: number;
  vacante?: boolean; // Dejar en false: la vacancia es por columna (índice 0)
}

@Component({
  selector: 'app-resultado',
  templateUrl: './resultado.component.html',
  styleUrls: ['./resultado.component.css'],
})
export class ResultadoComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  logoUrl = 'assets/logo-loteria.svg';
  sorteo?: SorteoHeader;
  resultados: ResultadoItem[] = [];
  wsSub: any;

  constructor(
    public ws: WebSocketService,
    private router: Router,
    public utilsService: UtilsService,
    private _auditoriaService: AuditoriaService,
    private extraccionService: ExtraccionService
  ) {}

  ngOnInit(): void {
    this._auditoriaService
      .auditarSeguimiento({ clientId: this.ws.clientId }, 'Inicio resultado')
      .catch((error) => {
        console.error('Error en la auditoría de inicio:', error);
      });

    document.addEventListener('keydown', this.handleKeyDown);

    this.ws.messages$.pipe(takeUntil(this.destroy$));
    // .subscribe((msg) => this.onPubSubMessage(msg));
    this.wsSub = this.ws.messages$.subscribe(async (msg: PubSubMessage) => {
      if (!msg?.topic) return;

      // Normalizo guiones a underscores por si vinieran así
      const topic = String(msg.topic).replace(/-/g, '_');

      await this._auditoriaService.auditarSeguimiento(
        {
          clientId: this.ws.clientId,
          topico: msg.topic,
          codigoJuego: msg.message.id_producto,
          numeroSorteo: msg.message.nro_sorteo,
        },
        'Mensaje ws',
        msg.topic
      );

      // Mapa de tópico -> ruta (ajustá paths si difieren en tu app)
      const ROUTE_BY_TOPIC: Record<string, string> = {
        caratulas_recibidas: '/sorteo-iniciado',
        resultados_recibidos: '/resultado',
        fin_sorteo: '/pozo-estimado',
      };

      const targetRoute = ROUTE_BY_TOPIC[topic];
      if (!targetRoute) return; // tópico no mapeado para navegación

      // Encabezado común que queremos propagar
      const src: any = msg.message ?? {};
      const id_producto = Number(src.id_producto);
      const nro_sorteo = Number(src.nro_sorteo);

      if (!Number.isFinite(id_producto) || !Number.isFinite(nro_sorteo)) {
        console.warn('[WS] IDs inválidos:', { id_producto, nro_sorteo });
        this.utilsService.openSnackBar(
          'No se pudieron determinar los IDs del sorteo.'
        );
        return;
      }

      const encabezado = {
        id_producto,
        id_sorteo: src.id_sorteo,
        nro_sorteo,
        // nombre_producto: src.nombre_producto,
        // fecha_sorteo: src.fecha_sorteo,
        // fecha_prescripcion: src.fecha_prescripcion,
        // fecha_proximo: src.fecha_proximo,
        topic, // útil por si la pantalla quiere saber desde qué evento llegó
      };

      // Lo guardo para que cualquier pantalla pueda leerlo aunque no tenga Router State
      try {
        sessionStorage.setItem('encabezado_sorteo', JSON.stringify(encabezado));
      } catch {
        /* storage puede estar deshabilitado: ignoramos */
      }

      // Navego con el encabezado en el state
      this.router.navigate([targetRoute], { state: encabezado });
    });
    // Ahora los resultados se obtienen del backend
    sessionStorage.getItem('encabezado_sorteo')
      ? (this.sorteo = this.utilsService.setSorteoCabecera(
          JSON.parse(sessionStorage.getItem('encabezado_sorteo') as string)
        ))
      : null;
    this.obtenerResultado();
    setTimeout(() => {
      this.router.navigate(['/pozo-estimado']);
    }, 60000);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = async (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      await this._auditoriaService
        .auditarSeguimiento({ clientId: this.ws.clientId }, 'Desconectado ws')
        .then(() => {
          localStorage.clear();
          sessionStorage.clear();
          this.ws.logoutCleanup();
          this.router.navigate(['/login']);
        });
    }
  };

  async obtenerResultado() {

    const datosSorteo = sessionStorage.getItem('encabezado_sorteo');

    if (datosSorteo) {
      const datosSorteoParsed = JSON.parse(datosSorteo);
      await this._auditoriaService.auditarSeguimiento(
        {
          clientId: this.ws.clientId,
          codigoJuego: datosSorteoParsed.id_producto,
          numeroSorteo: datosSorteoParsed.nro_sorteo,
          topico: datosSorteoParsed.topic,
        },
        'Llamada verExtracto'
      );

      this.extraccionService
        .verExtracto(
          'P',
          datosSorteoParsed.id_sorteo,
          sessionStorage.getItem('USERID') as string
        )
        .subscribe((result: ExtraccionResultado[]) => {
          // Transformar los datos del backend al formato de la UI
          // Agrupar por modalidad y armar hasta 3 premios por modalidad
          sessionStorage.setItem(
            'pozo_estimado',
            result[0].pozo_estimado.toString()
          );
          const agrupados: { [modalidad: string]: ResultadoItem } = {};
          result.forEach((item) => {
            if (!agrupados[item.modalidad]) {
              agrupados[item.modalidad] = {
                modalidad: item.modalidad,
                numeros: [],
                adicionales: [],
                ganadores: 0,
                ganadoresPorPremio: [],
                premioUnitario: 0,
                premioTotal: 0,
                vacante: false,
              };
            }
            // Inicializar arrays si no existen
            if (!agrupados[item.modalidad].numeros)
              agrupados[item.modalidad].numeros = [];
            if (!agrupados[item.modalidad].adicionales)
              agrupados[item.modalidad].adicionales = [];
            if (!agrupados[item.modalidad].ganadoresPorPremio)
              agrupados[item.modalidad].ganadoresPorPremio = [];
            const idx = agrupados[item.modalidad].numeros.length;
            agrupados[item.modalidad].numeros[idx] =
              item.premio === '' ? 'VACANTE' : item.premio;
            agrupados[item.modalidad].adicionales![idx] = item.importe_premio;
            agrupados[item.modalidad].ganadoresPorPremio![idx] =
              item.cant_ganadores;
            agrupados[item.modalidad].ganadores =
              (agrupados[item.modalidad].ganadores || 0) + item.cant_ganadores;
            agrupados[item.modalidad].premioUnitario = item.importe_premio;
            agrupados[item.modalidad].premioTotal = item.importe_pozo;
            if (item.premio === 'VACANTE')
              agrupados[item.modalidad].vacante = true;
          });
          this.resultados = Object.values(agrupados);
        });
      await this._auditoriaService.auditarSeguimiento(
        {
          clientId: this.ws.clientId,
          codigoJuego: datosSorteoParsed.id_producto,
          numeroSorteo: datosSorteoParsed.nro_sorteo,
          topico: datosSorteoParsed.topic,
        },
        'Resp. verExtracto'
      );
    }
  }

  // *ngFor trackBy
  trackByRes = (i: number, r: ResultadoItem) => r.modalidad || i;
  public isVacante(r: ResultadoItem, i: number): boolean {
    const v = r?.numeros?.[i];
    if (v == null) return true;
    const s = String(v).trim().toUpperCase();
    return s === '' || s === 'VACANTE';
  }

  public getNum(r: ResultadoItem, i: number): string | number | null {
    return this.isVacante(r, i) ? null : r.numeros?.[i] ?? null;
  }

  public getImp(r: ResultadoItem, i: number): number | null {
    const imp = r.adicionales?.[i];
    const n =
      typeof imp === 'string'
        ? Number(imp.replace(/\./g, '').replace(',', '.'))
        : Number(imp);
    return Number.isFinite(n) ? n : null;
  }
}
