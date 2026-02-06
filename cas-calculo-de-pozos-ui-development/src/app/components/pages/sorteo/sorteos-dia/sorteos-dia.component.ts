import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { Sorteo } from 'src/app/interfaces/sorteo';
import { ActaSorteoService } from 'src/app/services/acta-sorteo.service';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';
import { DatosSorteoConfirmacion, PublicarExtractoDialogComponent } from 'src/app/components/shared/publicar-extracto-dialog/publicar-extracto-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { PublicacionExtractoService } from 'src/app/services/publicacion/publicacion-extracto.service';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';

@Component({
  selector: 'app-sorteos-dia',
  templateUrl: './sorteos-dia.component.html',
  styleUrls: ['./sorteos-dia.component.css'],
})
export class SorteosDiaComponent implements OnInit {
  sorteosDia: Sorteo[] = [];
  auxSorteo: Sorteo[] = [];
  filaSorteo!: Sorteo;
  dataSource: Sorteo[] = [];
  usuarioEscribano!: boolean;
  displayedColumns: string[] = ['juego', 'nro', 'hora', 'estado','acciones'];
  forma: FormGroup;
  loading: boolean = true;
  iniciandoSorteo = false;
  mensajeSorteo = '';
  constructor(
    private sorteoService: SorteoService,
    private route: ActivatedRoute,
    private utilsService: UtilsService,
    private formBuilder: FormBuilder,
    private dialog: MatDialog,
    private _publicacionService: PublicacionExtractoService,
    private actaSorteoService: ActaSorteoService,
    private _sorteoState: SorteoStateService,
    
  ) {
    this.forma = this.formBuilder.group({
      producto: new FormControl(''),
      sorteo: new FormControl(''),
      incluyeFinalizados: new FormControl(false),
    });
  }

  aplicarFiltros() {
    const producto = this.forma.controls['producto'].value?.toLowerCase() || '';
    const sorteo = this.forma.controls['sorteo'].value?.toLowerCase() || '';
    this.dataSource = this.sorteosDia.filter(s =>
      (producto === '' || s.juegodesc?.toLowerCase().includes(producto)) &&
      (sorteo === '' || s.nroSorteo?.toString().toLowerCase().includes(sorteo))
    );
  }

  ngOnInit() {
    this.usuarioEscribano = this.utilsService.getLS('ESESCRIBANO') == 'true' ? true : false;
    const modo = this.route.snapshot.data['modo'];

    if (modo === 'anteriores') {
      this.forma.controls['incluyeFinalizados'].setValue(true);
    } else {
      this.forma.controls['incluyeFinalizados'].setValue(false);
    }
      this.obtenerSorteosDia(false);
    }

  async obtenerSorteosDia(change: boolean, modo?: string) {
    this.loading = true;
    this.sorteosDia = [];
    this.dataSource = [];

    const incluyeFinalizados = !!this.forma.controls['incluyeFinalizados'].value;

    try {
      const response = (await firstValueFrom(this.sorteoService.getSorteosDia(change === false ? (this.usuarioEscribano || incluyeFinalizados) : incluyeFinalizados))) as ResponseModel<any>;

      this.loading = false;

      if (response.returnset[0].RCode === 1 && response.dataset) {
        this.auxSorteo = response.dataset.map((item: any) => ({
          ...item,
          idJuego: item.idJuego ?? item.idjuego ?? item.IDJUEGO,
          nroSorteo: item.nroSorteo ?? item.nrosorteo ?? item.NROSORTEO,
          sorteado: item.sorteado ?? item.SORTEADO,
          juegodesc: item.juegodesc ?? item.juegoDesc ?? item.producto,
          estado_largo_sorteo: item.estado_largo_sorteo ?? item.ESTADO_LARGO_SORTEO ?? item.estado,
          fecha_display: item.fecha_display ?? item.FECHA_DISPLAY ?? item.fechahoraproximo_display,
          estado_sorteo: item.estado_sorteo ?? item.ESTADO_SORTEO,
          idPgmSorteo: item.idPgmSorteo ?? item.idpgmsorteo ?? 0,
          fechahoraproximo_display: item.fechahoraproximo_display ?? item.FECHAHORAPROXIMO_DISPLAY
        }));

        this.sorteosDia = this.auxSorteo.filter((element: any) => {
          element.fechahoraprescripcion_display = element.fechahoraproximo_display?.substring(0, 10) || '';

          const esJuegoPermitido = element.idJuego == 4 || element.idJuego == 13;
          if (!esJuegoPermitido) return false;

          const esPendiente = element.sorteado == '0' || element.idPgmSorteo === 0;
          const esFinalizado = element.sorteado == '9';

          if (esPendiente) return true;
          return incluyeFinalizados && esFinalizado;
        });

        this.dataSource = [...this.sorteosDia];
        
      } else {
        this.utilsService.openSnackBar(response.returnset[0].RTxt || 'No hay sorteos');
      }
    } catch (error) {
      this.loading = false;
      this.utilsService.openSnackBar('Error al conectar con el servidor');
    }
  }

  mostrarBotonImprimir(element: any): boolean {
    return element.sorteado === '9';
  }

  imprimirActa(element: any) {
    this.actaSorteoService.mostrarReporte(element.id);
  }

  OnChange(event: any) {
    this.dataSource = [];
    this.sorteosDia = [];
    this.auxSorteo = [];
    this.forma.controls['incluyeFinalizados'].setValue(event.checked);
    this.obtenerSorteosDia(true, 'EXISTENTES');
  }


  async iniciarSorteo(element: any) {
    this.loading = true;
    this.mensajeSorteo = 'Iniciando sorteo…';

    this.sorteoService.iniciarSorteo(element.idJuego, element.nroSorteo, element.idPgmSorteo).subscribe({
      next: async (resp) => {
        if (!resp) {
          this.loading = false;
          this.utilsService.openSnackBar('No se pudo iniciar el sorteo');
          return;
        }
        await this.obtenerSorteosDia(false);
        this._sorteoState.solicitarActualizacion();

        this.loading = false;
        this.utilsService.openSnackBar('Sorteo iniciado con éxito');
      },
      error: () => {
        this.loading = false;
        this.utilsService.openSnackBar('Error al iniciar el sorteo');
      },
    });
  }


  mostrarBotonIniciar(element: any, index: number): boolean {
   if (element.sorteado !== '0') return false;

     const primerPendiente = this.dataSource.find(
      (s) => s.idJuego === element.idJuego && s.sorteado === '0'
    );

    return primerPendiente === element;
    // this.router.navigate(ruta, { relativeTo: this.route.parent });
  }

  abrirModalDespublicacion(row: any){    
        const datosParaModal: DatosSorteoConfirmacion = {
          titulo: "¿Desea despublicar el extracto?" ,
          mensajeDetalle: "Se despublicará el extracto del siguiente sorteo: ",
          juegoDesc: row.juegoDesc,
          nrosorteo: row.nrosorteo,
          fecha: row.fecha, 
        };
        
        const dialogRef = this.dialog.open(PublicarExtractoDialogComponent, {
          data: datosParaModal,
          panelClass: 'dialog-confirmacion', 
          width: '450px' 
        });
        
        dialogRef.afterClosed().subscribe(result =>{
          if(result === 1){
            this._publicacionService.despublicarExtracto(row.idjuego, row.nrosorteo).subscribe({
              next: () => {
                this.utilsService.openSnackBar('Cambio de estado realizado');
                this.obtenerSorteosDia(false);
                this._sorteoState.solicitarActualizacion();
              },
              error: () => {
                this.loading = false;
                this.utilsService.openSnackBar('No se pudo cambiar el estado');
              }
          });
       }
  });
}
}
