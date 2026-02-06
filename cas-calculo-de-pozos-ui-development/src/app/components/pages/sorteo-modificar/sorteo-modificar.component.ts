import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { ActaSorteo } from 'src/app/interfaces/acta-sorteo';
import { ActaSorteoService } from 'src/app/services/acta-sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';
import { ExtraccionService } from 'src/app/services/extraccion/extraccion.service';
import { ActaInfo } from 'src/app/interfaces/acta-info';
import { Maletin } from 'src/app/interfaces/maletin';
import { Subscription } from 'rxjs';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { MaletinDisponible } from 'src/app/interfaces/maletin-disponible';
import { Uso } from 'src/app/interfaces/uso';
import { AutoridadInicial } from 'src/app/interfaces/empleado';
import {
  DatosSorteoConfirmacion,
  PublicarExtractoDialogComponent,
} from '../../shared/publicar-extracto-dialog/publicar-extracto-dialog.component';
import { PublicacionExtractoService } from 'src/app/services/publicacion/publicacion-extracto.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sorteo-modificar',
  templateUrl: './sorteo-modificar.component.html',
  styleUrls: ['./sorteo-modificar.component.css'],
})
export class SorteoModificarComponent implements OnInit {
  actasAModificar!: ActaSorteo;
  actaSorteo!: ActaInfo;
  loading = false;
  mensaje: string = '';
  dataSource!: MatTableDataSource<Maletin>;
  btnValidar: boolean = false;
  horaFinalizacion: string = '';
  horaInicio: string = '';
  idExtraccion: string = '';
  private sub: Subscription;
  private sorteoActual: SorteoNavbar | null = null;
  cambiosPendientes: boolean = false;
  private valoresIniciales!: ActaInfo;
  private formSub?: Subscription;
  escribano: AutoridadInicial = {} as AutoridadInicial;
  listaMaletinesDisponibles: MaletinDisponible[] = [];
  listaUsos: Uso[] = [];
  listaMaletinesSorteo: Maletin[] = [];
  mostrarPrevisualizar: boolean = false;
  actaConfirmada: boolean = false;
  forma: FormGroup = new FormGroup({
    acta: new FormControl(''),
    escribano: new FormControl('', Validators.required),
    estado: new FormControl(''),
    fecha: new FormControl(''),
    fechaSorteo: new FormControl(''),
    horaInicioFiscalizacion: new FormControl('', [
      Validators.required,
      Validators.pattern(/^([01][0-9]|2[0-3]):([0-5][0-9])$/),
    ]),
    horaInicioSorteo: new FormControl('', [
      Validators.required,
      Validators.pattern(/^([01][0-9]|2[0-3]):([0-5][0-9])$/),
    ]),
    horaFinalizacion: new FormControl('', [
      Validators.required,
      Validators.pattern(/^([01][0-9]|2[0-3]):([0-5][0-9])$/),
    ]),
    observaciones: new FormControl(''),
    fechaPrescripcion: new FormControl('', Validators.required),
    md5: new FormControl(''),
  });
  constructor(
    private actaSorteoService: ActaSorteoService,
    public dialog: MatDialog,
    private utilsService: UtilsService,
    private extraccionService: ExtraccionService,
    private publicacionService: PublicacionExtractoService,
    private _sorteoState: SorteoStateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.sub = this._sorteoState.sorteoActual$.subscribe((s) => {
      this.sorteoActual = s;
      if (s) {
        this.obtenerEscribano();
        this.cargarDatosDelSorteo();
      }
    });
    this.btnValidar = false;
  }
  /**
   * Formatea automáticamente un campo de hora mientras el usuario escribe.
   * -Inserta los dos puntos automaticamente al ingresar el tercer numero.
   * -Limita la entrada al formato "HH:mm"
   * -Actualiza el FormControl.
   * -Elimina los caracteres no numericos.
   * @param event Event-Evento que trasmite el input
   * @param controlName string-Recibimos el nombre del formControl.
   */
  formatearHora(event: Event, formControl: string): void {
    const input = event.target as HTMLInputElement;
    let valor = input.value;


    valor = valor.replace(/\D/g, '');


    if (valor.length > 4) {
      valor = valor.substring(0, 4);
    }


    if (valor.length > 2) {
      valor = valor.substring(0, 2) + ':' + valor.substring(2);
    }


    input.value = valor;


    this.forma.get(formControl)?.setValue(valor, { emitEvent: false });
  }
  private obtenerEscribano(): void {
    this.actaSorteoService
      .obtenerEscribano(
        this.sorteoActual?.nrosorteo as number,
        this.sorteoActual?.idjuego as number
      )
      .subscribe({
        next: (res: AutoridadInicial[]) => {
          if (res.length != 0 || res != undefined) {
            const escribano: AutoridadInicial = res.find(
              (p) => p.cargo === 'Escribano/a c/ Reg.Esp.'
            ) as AutoridadInicial;
            this.escribano = escribano;
          }
        },
        error: (error) => {
          this.utilsService.openSnackBar('Error:' + error);
        },
      });
  }
  cargarDatosDelSorteo(): void {
    this.actaSorteoService.obtenerActasAModificar().subscribe((response) => {
      if (!response || response.length === 0) {
        this.mensaje = 'No se encontraron sorteos, esperando a sala de sorteos';
        this.loading = false;
        return;
      }
      const acta = this.sorteoActual
        ? response.find(
            (item: ActaSorteo) =>
              item.codJuego === this.sorteoActual?.idjuego &&
              item.nrosorteo === this.sorteoActual.nrosorteo
          )
        : null;
      if (!acta) {
        this.mensaje = 'Sin sorteo iniciado, esperando a sala de sorteos';
        this.loading = false;
        return;
      }

      this.actasAModificar = acta;

      this.actaSorteoService
        .actualizarActa(
          this.actasAModificar.idSorteo,
          this.actasAModificar.idActa
        )
        .subscribe((resp) => {
          if (!resp || resp.length === 0) {
            this.loading = false;
            return;
          }
          this.loading = true;
          this.actaSorteo = resp[0];
          this.obtenerExtraccionesActivas();
          this.setFormControls();

          if (this.sorteoActual && this.sorteoActual.sorteado === '9') {
            this.actaConfirmada = true;
            this.forma.disable();
            this.mostrarPrevisualizar = false;
            this.btnValidar = false;
          }
        });
    });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  get puedeImprimir(): boolean {
    return (
      !!this.sorteoActual &&
      +this.sorteoActual.sorteado >= 6 &&
      !this.cambiosPendientes
    );
  }

  get mostrarImprimir(): boolean {
    return !!this.sorteoActual && +this.sorteoActual.sorteado >= 6;
  }

  get puedeConfirmar(): boolean {
    return (
      !!this.sorteoActual &&
      +this.sorteoActual.sorteado <= 6 &&
      !this.cambiosPendientes
    );
  }

  get mostrarConfirmar(): boolean {
    return !!this.sorteoActual && +this.sorteoActual.sorteado <= 6;
  }

  get habilitarActualizar(): boolean {
    return this.cambiosPendientes && this.forma.valid;
  }

  setFormControls() {
    this.forma.patchValue(
      {
        acta:
          this.actasAModificar.producto +
          ' N° ' +
          this.actasAModificar.nrosorteo,
        fechaSorteo: this.actasAModificar.fecha,
        horaInicioFiscalizacion: this.actaSorteo.hrSiendo,
        horaInicioSorteo: this.actaSorteo.hrInicio,
        horaFinalizacion: this.actaSorteo.hrFin,
        fechaPrescripcion: this.sorteoActual?.fechahoraprescripcion_display,
        escribano: this.escribano.autoridad,
        observaciones: this.actaSorteo.observaciones,
        md5: this.actaSorteo.md5Rec,
      },
      { emitEvent: false }
    );

    this.valoresIniciales = this.forma.getRawValue();
    this.forma.markAllAsTouched();

    this.cambiosPendientes = false;
    this.btnValidar = false;

    if (this.formSub) this.formSub.unsubscribe();

    if (!this.actaConfirmada) {
      this.mostrarPrevisualizar = true;
      this.formSub = this.forma.valueChanges.subscribe(() => {
        const valoresActuales = this.forma.getRawValue();
        const huboCambios =
          JSON.stringify(this.valoresIniciales) !==
          JSON.stringify(valoresActuales);

        this.cambiosPendientes = huboCambios && this.forma.valid;
        this.btnValidar = this.cambiosPendientes;

        if (huboCambios) {
          this.mostrarPrevisualizar = false;
        }
      });
    }
  }

  obtenerExtraccionesActivas() {
    this.extraccionService
      .getExtraccionesActivas(
        3,
        this.actasAModificar['codJuego'],
        this.actasAModificar['nrosorteo']
      )
      .subscribe((response) => {
        this.idExtraccion = response[0].estSorId;
        if (response[0].estSorEstado == '5' && this.actaSorteo.hrFin == '') {
          this.obtenerExtractoFinal();
        } else {
          this.actaSorteo.hrFin = this.actaSorteo.hrFin;
          this.actaSorteo.hrInicio = this.actaSorteo.hrInicio;
        }
      });
  }

  obtenerExtractoFinal() {
    this.extraccionService
      .verExtractoFinal(this.actaSorteo['idSorteo'], this.idExtraccion)
      .subscribe((response) => {
        this.actaSorteo.hrFin = response[response.length - 1].fecha_hora.slice(
          11,
          16
        );
        this.actaSorteo.hrInicio = response[0].fecha_hora.slice(11, 16);
      });
  }

  setearFecha(fecha: string, hora: string) {
    const newFecha =
      fecha.substring(6, 10) +
      '-' +
      fecha.substring(3, 5) +
      '-' +
      fecha.substring(0, 2) +
      ' ' +
      hora;
    return newFecha;
  }

  actaSorteoUpdate() {
    const horaInicio = this.setearFecha(
      this.actasAModificar.fecha.toString(),
      this.forma.controls['horaInicioSorteo'].value
    );
    const horaFin = this.setearFecha(
      this.actasAModificar.fecha.toString(),
      this.forma.controls['horaFinalizacion'].value
    );
    const jsbody = {
      Par_Modo: 'U',
      Par_Sorteo: this.actasAModificar.idSorteo,
      Par_Acta: this.actaSorteo.idActa,
      Par_Siendo: this.forma.controls['horaInicioFiscalizacion'].value,
      Par_hrInicio: horaInicio,
      Par_hrFin: horaFin,
      Par_Escribano: this.escribano.idAutoridad,
      Par_Observaciones: this.forma.controls['observaciones'].value,
      Par_usuario: this.utilsService.getLS('USERID'),
    };

    if (
      this.forma.controls['horaInicioFiscalizacion'].value <=
        this.forma.controls['horaInicioSorteo'].value &&
      this.forma.controls['horaInicioSorteo'].value <=
        this.forma.controls['horaFinalizacion'].value
    ) {
      this.actaSorteoService
        .hacerActaSorteo(JSON.stringify(jsbody), jsbody.Par_Modo)
        .subscribe(() => {
          this.utilsService.openSnackBar('Acta actualizada correctamente');
          this.actualizarActa();
          this.valoresIniciales = this.forma.getRawValue();
          this.cambiosPendientes = false;
          this.btnValidar = false;
          this.mostrarPrevisualizar = true;
        });
    } else if (
      this.forma.controls['horaInicioFiscalizacion'].value >
      this.forma.controls['horaInicioSorteo'].value
    ) {
      this.utilsService.openSnackBar(
        'Hora de inicio del sorteo debe ser posterior a hora de inicio de fiscalización'
      );
    } else if (
      this.forma.controls['horaInicioSorteo'].value >
      this.forma.controls['horaFinalizacion'].value
    ) {
      this.utilsService.openSnackBar(
        'Hora de finalización del sorteo debe ser posterior a la hora de inicio del sorteo'
      );
    }
  }

  actualizarActa() {
    this.actaSorteoService
      .actualizarActa(
        this.actasAModificar.idSorteo,
        this.actasAModificar.idActa
      )
      .subscribe((response: ActaInfo[]) => {
        this.actaSorteo = response[0];
      });
  }

  mostrarReporte() {
    this.actaSorteoService.mostrarReporte(this.actaSorteo.idSorteo);
  }

  abrirModalPublicacion() {
    if (!this.sorteoActual) {
      this.utilsService.openSnackBar('No hay sorteo actual para publicar.');
      return;
    }

    if (this.forma.invalid) {
      this.utilsService.openSnackBar('Faltan completar campos para publicar el extracto');
      return;
    }

    const estado = Number(this.sorteoActual.sorteado);

    if (estado === 9) {
      this.utilsService.openSnackBar("El sorteo ya se encuentra publicado");
      return;
    }

    if (estado < 2 || estado > 6) {
      this.utilsService.openSnackBar("El sorteo no se encuentra en condiciones de publicarse");
      return;
    }

    const datosParaModal: DatosSorteoConfirmacion = {
      titulo: '¿Desea confirmar la publicación?',
      mensajeDetalle: 'Se publicará el extracto del siguiente sorteo: ',
      juegoDesc: this.sorteoActual.juegoDesc,
      nrosorteo: this.sorteoActual.nrosorteo,
      fecha: this.sorteoActual.fecha,
    };

    const dialogRef = this.dialog.open(PublicarExtractoDialogComponent, {
      data: datosParaModal,
      panelClass: 'dialog-confirmacion',
    width: '450px',
  });

  dialogRef.afterClosed().subscribe(result => {

    if (result !== 1 || !this.sorteoActual) {
      return;
    }

    const publicar = () => {
      // this.publicacionService.publicarExtracto();
      this._sorteoState.solicitarActualizacion();
      this.mostrarReporte();

      this.forma.disable();
      this.actaConfirmada = true;
      this.mostrarPrevisualizar = false;
      this.btnValidar = false;
      this.cambiosPendientes = false;

      this.router.navigate(['menu']);
    };

    if (estado != 6) {
      this.publicacionService.actualizarEstadoSorteo(6, this.sorteoActual.idjuego, this.sorteoActual.nrosorteo).subscribe({
        next: (res) => {
          if (res[0]?.RCode !== 1) {
            this.utilsService.openSnackBar("Error al pasar a estado 6.");
            return;
          }

          this.publicacionService.actualizarEstadoSorteo(9, this.sorteoActual!.idjuego, this.sorteoActual!.nrosorteo).subscribe({
            next: (res) => {
              if (res[0]?.RCode === 1) {
                publicar();
              } else {
                this.utilsService.openSnackBar("Error al pasar a estado 9.");
              }
            },
            error: () => {
              this.utilsService.openSnackBar("Error de comunicación al pasar a estado 9.");
            }   
          });
        },
        error: () => {
          this.utilsService.openSnackBar("Error de comunicación al pasar a estado 6.");
        }
      });
    } else {
      this.publicacionService.actualizarEstadoSorteo(9, this.sorteoActual.idjuego, this.sorteoActual.nrosorteo).subscribe({
        next: (res) => {
          if (res[0]?.RCode === 1) {
            publicar();
          } else {
            this.utilsService.openSnackBar("Error al pasar a estado 9.");
          }
        },
        error: () => {
          this.utilsService.openSnackBar("Error de comunicación al pasar a estado 9.");
        }
      });
    }

  });
}
}
