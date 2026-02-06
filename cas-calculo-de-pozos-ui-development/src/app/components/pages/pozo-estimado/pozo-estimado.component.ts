import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { WebSocketService } from 'src/app/services/ws/websocket.service';
import { PubSubMessage } from 'src/app/interfaces/sorteo-interfaces';
import { UtilsService } from 'src/app/services/utils.service';
import { AuditoriaService } from 'src/app/services/auditoria.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { AppConfig } from 'src/app/app.config';

interface ProximoSorteoPanel {
  monto: number;
}

interface PozoEstimadoItem {
  modalidad: string;
  apuestasEstimadas: number;
  pozoEstimado: number;
}

@Component({
  selector: 'app-pozo-estimado',
  templateUrl: './pozo-estimado.component.html',
  styleUrls: ['./pozo-estimado.component.css'],
})
export class PozoEstimadoComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  proximo!: ProximoSorteoPanel;

  Math = Math;
  logoUrl = 'assets/logo-loteria.svg';
  pozos: PozoEstimadoItem[] = [];
  wsSub: any;
  pozoEstimado: number;
  fechaProximoSorteo: string;
  rutaLogo: string | null = null;
  private urlDevCas: string;
  public timeoutId: number;
  constructor(
    public ws: WebSocketService,
    private router: Router,
    private appConfig: AppConfig,
    public utilsService: UtilsService,
    public _auditoriaService: AuditoriaService,
    private http: HttpClient
  ) {
    this.urlDevCas = this.appConfig.getConfig('api_dev_cas');
  }

  async ngOnInit(): Promise<void> {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    this._auditoriaService
      .auditarSeguimiento(
        { clientId: this.ws.clientId },
        'Inicio pozo estimado'
      )
      .catch((error: any) => {
        console.error('Error en la auditoría de inicio:', error);
      });

    document.addEventListener('keydown', this.handleKeyDown);

    this.ws.messages$.pipe(takeUntil(this.destroy$));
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

    this.utilsService.setSorteoCabecera(
      JSON.parse(sessionStorage.getItem('encabezado_sorteo') as string)
    );

    const encabezado: any = JSON.parse(
      sessionStorage.getItem('encabezado_sorteo') as string
    );

    const datosS = await this.llamarVerCfgSorteo(
      encabezado!.id_producto,
      encabezado!.nro_sorteo,
      'S'
    );
    this.pozoEstimado = sessionStorage.getItem('pozo_estimado')
      ? Number(sessionStorage.getItem('pozo_estimado'))
      : 0;

    if (datosS) {
      if (datosS[0]?.FH_Proximo_Sorteo) {
        this.fechaProximoSorteo = this.formatearFecha(
          datosS[0]?.FH_Proximo_Sorteo
        );
      } else this.fechaProximoSorteo = '';
      if (datosS[0]?.Producto) {
        const logo = datosS[0]?.Producto;
        this.rutaLogo = 'assets/images/' + logo + '.png';
      } else this.rutaLogo = null;
    }
    this.timeoutId = window.setTimeout(() => {
      this.router.navigate(['/sorteos-del-dia']);
    },  600000);
  }
  private async llamarVerCfgSorteo(
    idProducto: number,
    nroSorteo: number,
    modo: 'S' | 'A'
  ) {
    // Modo 'S': llamada real
    // ⚠️ El proc rompe con string vacío; usamos número
    const jurisdiccion = Number(this.utilsService.getLS('IDJURISDICCION')) || 1;

    const jsbody = JSON.stringify({
      Par_Producto: idProducto,
      Par_Sorteo: nroSorteo,
      Par_Modo: modo,
      Par_Jurisdiccion: jurisdiccion,
    });

    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const url = `${this.urlDevCas}api/proc/VerCfgSorteo`;

    await this._auditoriaService.auditarSeguimiento(
      {
        clientId: this.ws.clientId,
        codigoJuego: String(idProducto),
        numeroSorteo: String(nroSorteo),
        topico: String(top),
      },
      `Llamada VerCfgSorteo (${modo})`
    );

    const res = await firstValueFrom(
      this.http.post<ResponseModel<any>>(url, jsbody, { headers })
    );

    await this._auditoriaService.auditarSeguimiento(
      {
        clientId: this.ws.clientId,
        codigoJuego: String(idProducto),
        numeroSorteo: String(nroSorteo),
        topico: String(top),
      },
      `Resp. VerCfgSorteo (${modo})`
    );

    if (res.returnset?.[0]?.RCode === 1 && res.returnset?.[0]?.RTxt === 'OK') {
      return res.dataset || [];
    } else {
      const errTxt = res.returnset?.[0]?.RTxt ?? 'Error desconocido';

      this.utilsService.openSnackBar(errTxt);
      return [];
    }
  }
  ngOnDestroy(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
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

  trackByPozo = (i: number, p: PozoEstimadoItem) => p.modalidad || i;

  private formatearFecha(fechaStr: string): string {
    // Suponemos que recibimos "19/10/2025 21:00"
    const [fecha, hora] = fechaStr.split(' ');
    const [dd, mm, yyyy] = fecha.split('/').map(Number);
    const [hh, min] = hora.split(':').map(Number);

    const d = new Date(yyyy, mm - 1, dd, hh, min); // meses van de 0 a 11

    // Arrays para nombres de días y meses
    const diasSemana = [
      'DOMINGO',
      'LUNES',
      'MARTES',
      'MIÉRCOLES',
      'JUEVES',
      'VIERNES',
      'SÁBADO',
    ];
    const meses = [
      'ENERO',
      'FEBRERO',
      'MARZO',
      'ABRIL',
      'MAYO',
      'JUNIO',
      'JULIO',
      'AGOSTO',
      'SEPTIEMBRE',
      'OCTUBRE',
      'NOVIEMBRE',
      'DICIEMBRE',
    ];

    const diaNombre = diasSemana[d.getDay()];
    const mesNombre = meses[d.getMonth()];

    // Formateamos la hora con 2 dígitos
    const hhStr = String(d.getHours()).padStart(2, '0');
    const mmStr = String(d.getMinutes()).padStart(2, '0');

    return `${diaNombre} ${dd} DE ${mesNombre} - ${hhStr}:${mmStr} HS`;
  }
}
