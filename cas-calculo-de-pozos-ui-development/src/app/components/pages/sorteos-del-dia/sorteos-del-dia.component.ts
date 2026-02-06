import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom, Subscription } from 'rxjs';

import { ResponseModel } from '../../../interfaces/response-model';
import { Sorteo } from '../../../interfaces/sorteo';
import { SorteoService } from '../../../services/sorteo/sorteo.service';
import { UtilsService } from '../../../services/utils.service';

// ⬇️ path correcto al WS (3 niveles)
import { PubSubMessage } from 'src/app/interfaces/sorteo-interfaces';
import { WebSocketService } from 'src/app/services/ws/websocket.service';
import { AuditoriaService } from 'src/app/services/auditoria.service';

@Component({
  selector: 'app-sorteos-del-dia',
  templateUrl: './sorteos-del-dia.component.html',
  styleUrls: ['./sorteos-del-dia.component.css'],
})
export class SorteosDelDiaComponent implements OnInit, OnDestroy {
  sorteosDelDia: Array<{ juegodesc: string; nroSorteo: number | string; hora: string }> =
    [];

  sorteosDia: Sorteo[] = [];
  auxSorteo: Sorteo[] = [];
  dataSource: Sorteo[] = [];
  filaSorteo!: Sorteo;

  usuarioEscribano!: boolean;
  displayedColumns: string[] = ['logo', 'juegodesc', 'nroSorteo', 'fecha', 'hora'];
  forma: FormGroup;
  loading = true;

  private wsSub?: Subscription;
  private pendingNavTimeout?: ReturnType<typeof setTimeout>;
  private readonly NAV_DELAY_MS = 30_000;

  soloQuiniBrinco: boolean | null = null;

  constructor(
    private sorteoService: SorteoService,
    private router: Router,
    private route: ActivatedRoute,
    private utilsService: UtilsService,
    private _auditoriaService: AuditoriaService,
    private formBuilder: FormBuilder,
    private ws: WebSocketService
  ) {
    this.forma = this.formBuilder.group({
      producto: new FormControl(''),
      sorteo: new FormControl(''),
      incluyeFinalizados: new FormControl(false),
    });
  }

  ngOnInit(): void {
    this.usuarioEscribano = this.utilsService.getLS('ESESCRIBANO') === 'true';

    document.addEventListener('keydown', this.handleKeyDown);


    // dejar WS vivo desde la primera pantalla post-login
    this.ws.connect();

    this._auditoriaService.auditarSeguimiento({ clientId: this.ws.clientId },'Inicio Sort. del día')
    .catch(error => {
      console.error('Error en la auditoría de inicio:', error);
    });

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
      if (!targetRoute) return; // tópico no mapeado para navegación

      // Encabezado común que queremos propagar
      const src: any = msg.message ?? {};
      const id_producto = Number(src.id_producto);
      const nro_sorteo = Number(src.nro_sorteo);

      if (!Number.isFinite(id_producto) || !Number.isFinite(nro_sorteo)) {
        console.warn('[WS] IDs inválidos:', { id_producto, nro_sorteo });
        this.utilsService.openSnackBar('No se pudieron determinar los IDs del sorteo.');
        return;
      }

      // this.sorteoService.getConfiguracionSorteo(id_producto, nro_sorteo).subscribe({
      //   next: (response) => {
      //     src.nombre_producto = response.Producto;
      //   },
      //   error: (error) => {

      //   }

      // });

      const encabezado = {
        id_producto,
        id_sorteo: src.id_sorteo,
        nro_sorteo,
        nombre_producto: src.nombre_producto,
        fecha_sorteo: src.fecha_sorteo,
        fecha_prescripcion: src.fecha_prescripcion,
        fecha_proximo: src.fecha_proximo,
        topic, // útil por si la pantalla quiere saber desde qué evento llegó
      };

      // Lo guardo para que cualquier pantalla pueda leerlo aunque no tenga Router State
      try {
        sessionStorage.setItem('encabezado_sorteo', JSON.stringify(encabezado));
      } catch { /* storage puede estar deshabilitado: ignoramos */ }

      // Navegación diferida: deja al usuario ver esta pantalla 30s
      if (this.pendingNavTimeout) {
        clearTimeout(this.pendingNavTimeout);
        this.pendingNavTimeout = undefined;
      }

      this.pendingNavTimeout = setTimeout(() => {
        this.router.navigate([targetRoute], { state: encabezado });
      }, this.NAV_DELAY_MS);
    });
    //carga inicial
    this.obtenerSorteosDia(false);
  }

  ngOnDestroy(): void {
    // NO desconectamos el socket aquí para que siga vivo en el resto del flujo
    this.wsSub?.unsubscribe();
    if (this.pendingNavTimeout) {
      clearTimeout(this.pendingNavTimeout);
      this.pendingNavTimeout = undefined;
    }
    document.removeEventListener('keydown', this.handleKeyDown)
  }

  private handleKeyDown = async (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      if (this.pendingNavTimeout) {
        clearTimeout(this.pendingNavTimeout);
        this.pendingNavTimeout = undefined;
      }
      await this._auditoriaService.auditarSeguimiento({clientId: this.ws.clientId}, 'Desconectado ws').then(()=>{
        localStorage.clear();
        sessionStorage.clear();
        this.ws.logoutCleanup();
        this.router.navigate(['/login']);
      })
    }
  };


  aplicarFiltros(): void {
    const producto = this.forma.controls['producto'].value?.toLowerCase() || '';
    const sorteo = this.forma.controls['sorteo'].value?.toLowerCase() || '';
    this.dataSource = this.sorteosDia.filter(
      (s) =>
        (producto === '' || s.juegodesc?.toLowerCase().includes(producto)) &&
        (sorteo === '' ||
          s.nroSorteo?.toString().toLowerCase().includes(sorteo))
    );

    this.sorteosDelDia = this.mapToVista(this.dataSource);
  }

  async obtenerSorteosDia(change: boolean, sorteo?: any) {
    this.loading = true;

      await this._auditoriaService.auditarSeguimiento(
        {
          clientId: this.ws.clientId,
        },
        'Llamada getSorteosDia'
      );

    try {
      const incluyeFinalizados =
        change === false
          ? this.usuarioEscribano
            ? true
            : this.forma.controls['incluyeFinalizados'].value
          : this.forma.controls['incluyeFinalizados'].value;


      const response = (await firstValueFrom(
        this.sorteoService.getSorteosDia(incluyeFinalizados)
      )) as ResponseModel<any>;
      await this._auditoriaService.auditarSeguimiento({clientId: this.ws.clientId,},
      'Resp. getSorteosDia'
    );

      if (response.returnset[0].RCode === -6003) {
        this.utilsService.openSnackBar(
          'Token expirado, por favor vuelva a iniciar sesión'
        );
        this.utilsService.goToLogin('/sorteos-del-dia');
        return null;
      } else if (response.returnset[0].RCode !== 1) {
        this.utilsService.openSnackBar(response.returnset[0].RTxt);
        return null;
      } else {
        if (response.dataset.length > 0) {
          this.auxSorteo = response.dataset;
          this.sorteosDia = [];
          this.auxSorteo.forEach((element: Sorteo) => {

            element.fechahoraprescripcion_display =
              element.fechahoraproximo_display.substring(0, 10);
            element.fecha_completa_display = this.obtenerFechaDisplay(element.fecha_completa_display);
            this.sorteosDia.push(element);
          });
          this.dataSource = this.sorteosDia;

          this.sorteosDelDia = this.mapToVista(this.sorteosDia);
          this.soloQuiniBrinco = this.verificarSoloQuiniBrinco()
          return response;
        } else {
          this.utilsService.openSnackBar('No hay sorteos para mostrar');
          this.sorteosDelDia = [];
          this.dataSource = [];
          this.sorteosDia = [];
          return null;
        }
      }
    } catch (error) {
      this.utilsService.openSnackBar('Ocurrió un error al cargar los sorteos.');

      return null
    } finally {
      this.loading = false;
    }
  }

  OnChange(event: any) {
    this.dataSource = [];
    this.sorteosDia = [];
    this.auxSorteo = [];
    this.forma.controls['incluyeFinalizados'].setValue(event.checked);
    this.obtenerSorteosDia(true);
  }

  // --- util privado: adapta Sorteo -> vista del mock
  private mapToVista(items: Sorteo[]) {
    return (items || [])
      .filter(
        (s) =>
          s.idJuego === 4 ||
          s.idJuego === 13
      )
      .map((s) => {
        const hora =
          s.fechahoraproximo_display?.substring(11, 16) ??
          s.fecha_display?.substring(11, 16) ??
          '';
        return {
          logo: 'assets/images/'+s.juegodesc+".png",
          fecha_completa_display: s.fecha_completa_display,
          juegodesc: s.juegodesc,
          nroSorteo: s.nroSorteo,
          hora,
        };
      })
      .sort((a, b) => a.hora.localeCompare(b.hora));
  }

  obtenerFechaDisplay(fechaCompleta: string): string {
    return fechaCompleta.trim().split(" ")[0];
}
  verificarSoloQuiniBrinco(): boolean{
    return !this.sorteosDelDia.some(s =>
      s.juegodesc.toLowerCase().includes("poceada")
    );
  }

}
