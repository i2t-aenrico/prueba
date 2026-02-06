import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UtilsService } from 'src/app/services/utils.service';
import { WebSocketService } from 'src/app/services/ws/websocket.service';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { PubSubMessage } from 'src/app/interfaces/sorteo-interfaces';
import { SorteoPremios } from 'src/app/interfaces/sorteo-premios';
import { AuditoriaService } from 'src/app/services/auditoria.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';


interface ModalidadPozo {
  modalidadNombre: string;
  primerPremio: number;
  pozoEnJuego: number;
}

@Component({
  selector: 'app-premios-en-juego',
  templateUrl: './premios-en-juego.component.html',
  styleUrls: ['./premios-en-juego.component.css'],

})
export class PremiosEnJuegoComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  premios: ModalidadPozo[] = [];
  loading = true;
  displayedColumns: string[] = ['modalidad', 'primerPremio', 'pozoEnJuego'];
  constructor(
    private router: Router,
    public ws: WebSocketService,
    private sorteoService: SorteoService,
    private _auditoriaService: AuditoriaService,
    public utilsService: UtilsService
  ) {}

  ngOnInit(): void {
    this._auditoriaService.auditarSeguimiento({ clientId: this.ws.clientId },'Inicio Premios en Juego')
    .catch(error => {
      console.error('Error en la auditoría de inicio:', error);
    });

    this.iniciarCargaDeDatos();

    document.addEventListener('keydown', this.handleKeyDown);


    this.ws.messages$.pipe(takeUntil(this.destroy$)).subscribe(async (msg: PubSubMessage) => {
      if (!msg?.topic || !msg.message) return;
      const topic = String(msg.topic).replace(/-/g, '_');

      console.warn(msg);

      await this._auditoriaService.auditarSeguimiento(
        { clientId: this.ws.clientId,
          topico: msg.topic,
          codigoJuego: msg.message.id_producto,
          numeroSorteo: msg.message.nro_sorteo,
        },
        'Mensaje ws',
        msg.topic
      )

      const ROUTE_BY_TOPIC: Record<string, string> = {
        caratulas_recibidas: '/sorteo-iniciado',
        resultados_recibidos: '/resultado',
        fin_sorteo: '/pozo-estimado',
      };

        const targetRoute = ROUTE_BY_TOPIC[topic];
          if (targetRoute) {
            this.navegarHacia(targetRoute, msg.message, topic);
          }
        });


  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    document.removeEventListener('keydown', this.handleKeyDown);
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

  private iniciarCargaDeDatos(): void {
    this.loading = true;
    const datosSorteoStr = sessionStorage.getItem('encabezado_sorteo');

    if (datosSorteoStr) {
      const datosSorteo = JSON.parse(datosSorteoStr);
      this.cargarDatosDePremios(
        datosSorteo.id_producto,
        datosSorteo.nro_sorteo
      );
    } else {
      this.utilsService.openSnackBar(
        'No se encontraron datos del sorteo para cargar.'
      );
      this.loading = false;
    }
  }

  private async cargarDatosDePremios(idProducto: number, nroSorteo: number, topic?: string): Promise<void> {

    await this._auditoriaService.auditarSeguimiento(
    {
      clientId: this.ws.clientId,
      codigoJuego: String(idProducto),
      numeroSorteo: String(nroSorteo),
      topico: topic
    }, 'Llamada getPremiosEnJuego');

    this.sorteoService.getPremiosEnJuego(idProducto, nroSorteo).subscribe({
      next: (response) => {
        if (response.returnset[0]?.RCode === 1 && response.dataset) {
          this.premios = this.mapearPremiosParaVista(response.dataset);
        } else {
          this.utilsService.openSnackBar(
            `Error al cargar los premios: ${response.returnset[0]?.RTxt}`
          );
        }
      },
      error: (err) => {
        console.error('Error HTTP en getPremiosEnJuego:', err);
        this.utilsService.openSnackBar(
          'Error de conexión al cargar los premios.'
        );
      },
      complete: () => {
        this.loading = false;
        this._auditoriaService.auditarSeguimiento(
        {
          clientId: this.ws.clientId,
          codigoJuego: String(idProducto),
          numeroSorteo: String(nroSorteo),
          topico: topic
        }, 'Resp. getPremiosEnJuego');
      },
    });
  }

  private mapearPremiosParaVista(premios: SorteoPremios[]): ModalidadPozo[] {
    const modalidadesMap = new Map<
      string,
      { primerPremio: number; pozoTotal: number }
    >();

    for (const premio of premios) {
      const modalidad = premio.modalidad;
      if (!modalidadesMap.has(modalidad)) {
        modalidadesMap.set(modalidad, { primerPremio: 0, pozoTotal: 0 });
      }
      const datosModalidad = modalidadesMap.get(modalidad)!;
      if (premio.de_premio.toLowerCase().includes('1° premio')) {
        datosModalidad.primerPremio = premio.importe_pozo;
      }
      datosModalidad.pozoTotal += premio.importe_pozo;
    }
    return Array.from(modalidadesMap.entries()).map(([nombre, datos]) => ({
      modalidadNombre: nombre,
      primerPremio: datos.primerPremio,
      pozoEnJuego: datos.pozoTotal,
    }));
  }



  private formatearFechaHora(fechaStr: string): {
    fecha: string;
    hora: string;
  } {
    if (!fechaStr || !fechaStr.includes(' ')) return { fecha: '', hora: '' };
    const [fechaParte, horaParte] = fechaStr.split(' ');
    return { fecha: fechaParte, hora: horaParte };
  }

  private navegarHacia(targetRoute: string, payload: any, topic: string): void {
    const encabezado = { ...payload, topic };
    try {
      sessionStorage.setItem('encabezado_sorteo', JSON.stringify(encabezado));
    } catch {}
    this.router.navigate([targetRoute], { state: encabezado });
  }

  trackByPremio = (i: number, p: ModalidadPozo) => p.modalidadNombre || i;
}
