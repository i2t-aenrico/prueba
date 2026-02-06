import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, firstValueFrom } from 'rxjs';

import { AppConfig } from 'src/app/app.config';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { UtilsService } from 'src/app/services/utils.service';

// ⬇️ path correcto al WS (3 niveles)
import { PubSubMessage } from 'src/app/interfaces/sorteo-interfaces';
import { WebSocketService } from 'src/app/services/ws/websocket.service';
import { AuditoriaService } from 'src/app/services/auditoria.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';

interface SorteoIniciadoVM {
  nroSorteo: number | string;
  juegoNombre: string;
  fecha?: Date | string;
  horaInicio?: Date | string;
  horaInicioTxt?: string;
  apuestasTotal: number;
  pozoTotal: number;
}

interface Autoridad {
  nombre: string;
  cargo: string;
}

export interface SorteoHeader {
  juegoNombre: string;
  nroSorteo: number | string;
  fecha?: string;
  horaInicioTxt?: string;
}

interface SorteoLS {
  id_producto: number,
  id_sorteo: string,
  nro_sorteo: number,
  topic: string
}

@Component({
  selector: 'app-sorteo-iniciado',
  templateUrl: './sorteo-iniciado.component.html',
  styleUrls: ['./sorteo-iniciado.component.css'],
})
export class SorteoIniciadoComponent implements OnInit, OnDestroy {
  private sub?: Subscription;

  logoUrl = 'assets/logo-loteria.svg';
  sorteo?: SorteoHeader; //o SorteoIniciadoVM, como no se usan los dos ultimos campos, uso este de momento
  autoridades: Autoridad[] = [];
  loading = true;
  autoridadesListadas: Autoridad[];
  displayedColumns: string[] = ["nombre", "cargo"];
  mensajeRecibido: PubSubMessage;
  sorteoLs: SorteoLS;

  private urlDevCas: string;

  private wsSub?: Subscription;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
    private appConfig: AppConfig,
    private utilsService: UtilsService,
    private _auditoriaService: AuditoriaService,
    private ws: WebSocketService,
    private _sorteoStateService: SorteoStateService,

  ) {
    this.urlDevCas = this.appConfig.getConfig('api_dev_cas');
  }

  async ngOnInit(): Promise<void> {

    // 1) history.state (cuando navegaste con { state: { id_producto, id_sorteo } })
    const st = (history.state || {}) as { id_producto?: any; id_sorteo?: any; nro_sorteo?: any; };
    let idProd: any = st.id_producto;
    let idSort: any = st.id_sorteo;
    let nroSort: any = st.nro_sorteo;

    const sorteoLsStr = sessionStorage.getItem('encabezado_sorteo');
    this.sorteoLs = sorteoLsStr ? JSON.parse(sorteoLsStr) : undefined;

    document.addEventListener('keydown', this.handleKeyDown);

    this.ws.connect();
    this._auditoriaService.auditarSeguimiento({ clientId: this.ws.clientId },'Inicio Sort. iniciado')
    .catch(error => {
      console.error('Error en la auditoría de inicio:', error);
    });
    // const datosSorteoStr = sessionStorage.getItem('encabezado_sorteo');
    // if (datosSorteoStr) {
    //   const datosSorteo = JSON.parse(datosSorteoStr);
    //   this.actualizarCabeceraSorteo(datosSorteo);
    // }
    this.wsSub = this.ws.messages$.subscribe(async (msg: PubSubMessage) => {
      if (!msg?.topic) return;

      await this._auditoriaService.auditarSeguimiento(
        { clientId: this.ws.clientId,
          topico: msg.topic,
          codigoJuego: msg.message.id_producto,
          numeroSorteo: msg.message.nro_sorteo,
        },
        'Mensaje ws',
        msg.topic
      )

      // Normalizo guiones a underscores por si vinieran así
      const topic = String(msg.topic).replace(/-/g, '_');

      // Mapa de tópico -> ruta (ajustá paths si difieren en tu app)
      const ROUTE_BY_TOPIC: Record<string, string> = {
        caratulas_recibidas: '/sorteo-iniciado',
        resultados_recibidos: '/resultado',
        fin_sorteo: '/pozo-estimado',
      };

      const targetRoute = ROUTE_BY_TOPIC[topic];
      if (!targetRoute) return;

      const src: any = msg.message ?? {};

      const id_producto = Number(src.id_producto);
      const nro_sorteo = Number(src.nro_sorteo);

      if (!Number.isFinite(id_producto) || !Number.isFinite(nro_sorteo)) {
        this.utilsService.openSnackBar('No se pudieron determinar los IDs del sorteo.');
        return;
      }

      const encabezado = {
        id_producto,
        id_sorteo: src.id_sorteo,
        nro_sorteo,
        topic, // útil por si la pantalla quiere saber desde qué evento llegó
      };

      // Lo guardo para que cualquier pantalla pueda leerlo aunque no tenga Router State
      try {
        sessionStorage.setItem('encabezado_sorteo', JSON.stringify(encabezado));
      } catch { /* storage puede estar deshabilitado: ignoramos */ }

      // Navego con el encabezado en el state
      this.router.navigate([targetRoute], { state: encabezado });
    });

    sessionStorage.getItem('encabezado_sorteo') ? this.sorteo = this.utilsService.setSorteoCabecera(JSON.parse(sessionStorage.getItem('encabezado_sorteo') as string)) : null;

    // 2) Si faltan, probá leer query params (?id_producto=...&id_sorteo=...)
    if (idProd == null || idSort == null || nroSort == null) {
      const qpm = await firstValueFrom(this.route.queryParamMap);
      idProd = idProd ?? qpm.get('id_producto');
      idSort = idSort ?? qpm.get('id_sorteo');
      nroSort = nroSort ?? qpm.get('nro_sorteo');
    }

    if (idProd != null && nroSort != null) {
      const idProductoNum = Number(idProd);
      const nroSorteoNum = Number(nroSort);

      if (Number.isFinite(idProductoNum) && Number.isFinite(nroSorteoNum)) {
        this.cargarDatos(idProductoNum, nroSorteoNum);
      } else {
        console.warn('[SorteoIniciado] IDs no numéricos:', { idProd, nroSort });
        this.utilsService.openSnackBar('IDs inválidos recibidos.');
        this.loading = false;
      }
    } else {
      console.warn('[SorteoIniciado] No llegaron IDs por navegación ni query.');
      this.utilsService.openSnackBar('No llegaron parámetros del sorteo.');
      this.loading = false;
    }

     setTimeout(() => {
    this.router.navigate(['/premios-en-juego']);
    }, 60000);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    document.removeEventListener('keydown', this.handleKeyDown)
  }

  private handleKeyDown = async (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      await this._auditoriaService.auditarSeguimiento({clientId: this.ws.clientId}, 'Desconectado ws').then(()=>{
        localStorage.clear();
        sessionStorage.clear();
        this.ws.logoutCleanup();
        this.router.navigate(['/login']);
      })
    }
  };

  private async cargarDatos(idProducto: number, nroSorteo: number) {
    try {
      this.loading = true;
      const datosS = await this.llamarVerCfgSorteo(idProducto, nroSorteo, 'S');
      const datosA = await this.llamarVerCfgSorteo(idProducto, nroSorteo, 'A');

      if (datosS.length) {
        this.hydrateSorteo(datosS[0]);
      } else {
        this.sorteo = undefined;
      }

      this.autoridades = (datosA || []).map((a: any) => {
        const crudo =
          a.autoridad ??
          a.nombre ??
          a.apellido_nombre ??
          [a.apellido, a.nombre].filter(Boolean).join(', ');

        const nombre = String(crudo ?? '')
          .replace(/\s+/g, ' ')
          .replace(/^,\s*|\s*,\s*$/g, '')
          .trim();

        const cargo = String(a.cargo ?? a.rol ?? '').trim();

        return { nombre, cargo };
      });

      this.autoridadesListadas = this.autoridades;

    } catch (err) {
      this.sorteo = undefined;
      this.autoridades = [];
    } finally {
      this.loading = false;
    }
  }

  private async llamarVerCfgSorteo(
    idProducto: number,
    idSorteo: number,
    modo: 'S' | 'A'
  ) {
    // Modo 'S': llamada real
    // ⚠️ El proc rompe con string vacío; usamos número
    const jurisdiccion = Number(this.utilsService.getLS('IDJURISDICCION')) || 1;

    const jsbody = JSON.stringify({
      Par_Producto: idProducto,
      Par_Sorteo: idSorteo,
      Par_Modo: modo,
      Par_Jurisdiccion: jurisdiccion,
    });

    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const url = `${this.urlDevCas}api/proc/VerCfgSorteo`;

    await this._auditoriaService.auditarSeguimiento(
    {
      clientId: this.ws.clientId,
      codigoJuego: String(this.sorteoLs.id_producto),
      numeroSorteo: String(this.sorteoLs.nro_sorteo),
      topico: String(this.sorteoLs.topic)
    }, `Llamada VerCfgSorteo (${modo})`);

    const res = await firstValueFrom(
      this.http.post<ResponseModel<any>>(url, jsbody, { headers })
    );

    await this._auditoriaService.auditarSeguimiento(
    {
      clientId: this.ws.clientId,
      codigoJuego: String(this.sorteoLs.id_producto),
      numeroSorteo: String(this.sorteoLs.nro_sorteo),
      topico: String(this.sorteoLs.topic)
    }, `Resp. VerCfgSorteo (${modo})`);

    if (res.returnset?.[0]?.RCode === 1 && res.returnset?.[0]?.RTxt === 'OK') {
      return res.dataset || [];
    } else {
      const errTxt = res.returnset?.[0]?.RTxt ?? 'Error desconocido';
      this.utilsService.openSnackBar(errTxt);
      return [];
    }
  }

  // ================== Template handlers ==================
  onNotificaciones(): void {}
  onSalir(): void {
    this.router.navigate(['/login']);
  }
  trackByAutoridad = (_: number, a: Autoridad) => `${a.nombre}-${a.cargo}`;

  // ================== Mapper ==================
  private hydrateSorteo(payload: any): void {
    if (!payload) return;

    // Fecha: el proc actual manda "08/08/2025" en Fecha_Sorteo (DD/MM/YYYY)
    const fechaCruda =
      payload.Fecha_Sorteo ??
      payload.fecha_sorteo ??
      payload.fecha ??
      payload.date;

    // Si querés mostrar tal cual, dejamos string; si preferís Date, usá parseFechaDMY(fechaCruda)
    const fecha =
      typeof fechaCruda === 'string' ? fechaCruda : fechaCruda ?? '';

    // Hora (si existiera en algún formato)
    const horaInicioCruda =
      payload.hora_inicio ?? payload.horaInicio ?? payload.hora;

    // Número de sorteo: PRIORIZAR NroSorteo (3291) por sobre idSorteo (UUID)
    const nro =
      payload.NroSorteo ??
      payload.nroSorteo ??
      payload.nro_sorteo ??
      payload.id_sorteo ?? // fallback a id si no viene el número
      payload.idSorteo ??
      '-';

    // Nombre del juego / producto
    const juego =
      payload.Producto ??
      payload.producto ??
      payload.juego_nombre ??
      payload.juego ??
      payload.nombre_juego ??
      '—';

  }

  // private actualizarCabeceraSorteo(payload: any): void {
  //   const { fecha, hora } = this.formatearFechaHora(payload.fecha_sorteo ?? '');
  //   const juegoNombre = payload.nombre_producto? payload.nombre_producto : ''

  //   this.sorteo = {
  //     nroSorteo: payload.nro_sorteo ?? '-',
  //     juegoNombre: juegoNombre ?? 'Sorteo',
  //     fecha: fecha,
  //     horaInicioTxt: hora,
  //   };

  //   this._sorteoStateService.setSorteoActualSeguimiento(this.sorteo);
  // }

  // private formatearFechaHora(fechaStr: string): {
  //   fecha: string;
  //   hora: string;
  // } {
  //   if (!fechaStr || !fechaStr.includes(' ')) return { fecha: '', hora: '' };
  //   const [fechaParte, horaParte] = fechaStr.split(' ');
  //   return { fecha: fechaParte, hora: horaParte };
  // }


}
