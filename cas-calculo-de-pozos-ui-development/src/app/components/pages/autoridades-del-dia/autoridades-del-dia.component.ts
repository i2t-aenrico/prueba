import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Autoridad, AutoridadInicial } from 'src/app/interfaces/empleado';
import { AutoridadesDelDiaService } from 'src/app/services/autoridades-del-dia/autoridades-del-dia.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { SelectAutoridadDialogComponent } from '../../shared/select-autoridad-dialog/select-autoridad-dialog';
import { UtilsService } from 'src/app/services/utils.service';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-autoridades-del-dia',
  templateUrl: './autoridades-del-dia.component.html',
  styleUrls: ['./autoridades-del-dia.component.css'],
})
export class AutoridadesDelDiaComponent implements OnInit {
  listaInicialAgenda: AutoridadInicial[] = [];
  empleadosSeleccionados: AutoridadInicial[] = [];
  idSorteo: string;
  nroSorteo: number;
  idJuego: number;
  loading: boolean;
  mensaje: string;
  dataSourceAut = new MatTableDataSource<AutoridadInicial>();
  displayedColumnsAut: string[] = ['autoridad', 'cargo', 'icono'];

  constructor(
    private autoridadesDelDiaService: AutoridadesDelDiaService,
    private sorteoStateService: SorteoStateService,
    private dialog: MatDialog,
    private utilsService: UtilsService
  ) {}

  ngOnInit(): void {
    this.sorteoStateService.sorteoActual$.subscribe({
      next: (sorteo) => {
        this.idSorteo = sorteo?.id as string;
        this.nroSorteo = sorteo?.nrosorteo as number;
        this.idJuego = sorteo?.idjuego as number;

        this.loading = false;
        this.mensaje = 'Cargando autoridades del día...';

        this.obtenerDatosIniciales();
      },
      error: (err) => {
        this.utilsService.openSnackBar(
          'Error al obtener el sorteo actual: ' + err
        );
      },
    });
  }

  private obtenerDatosIniciales(): void {
    this.autoridadesDelDiaService
      .obtenerAgenda(this.nroSorteo, this.idJuego)
      .subscribe({
        next: (res: AutoridadInicial[]) => {
          if (res && Array.isArray(res) && res.length > 0) {
            this.listaInicialAgenda = res;

            this.loading = true;
            this.mensaje = '';

            this.asignarValoresIniciales();
          } else {
            this.loading = true;
            this.mensaje = 'No se encuentra la agenda del día';
          }
        },
        error: (err) => {
          this.loading = true;
          this.mensaje = 'Error al obtener la agenda del día';
          this.utilsService.openSnackBar(
            'Error al obtener la agenda del día: ' + err
          );
        },
      });
  }

  private asignarValoresIniciales(): void {
    this.empleadosSeleccionados = [];
    this.empleadosSeleccionados.push(...this.listaInicialAgenda);
    this.dataSourceAut = new MatTableDataSource(this.empleadosSeleccionados);
  }

  abrirDialogoEmpleadosDisponibles(): void {
    this.autoridadesDelDiaService.obtenerEmpleados(this.idSorteo).subscribe({
      next: (res: Autoridad[]) => {
        if (res && Array.isArray(res) && res.length > 0) {
          const listaEmpleadosDisponibles: AutoridadInicial[] = res.map(
            (item: Autoridad) => ({
              aut_codigo: item.aut_codigo,
              idAutoridad: item.id,
              autoridad: item.name,
              car_cargo: null,
              cargo: item.cargo,
              orden: 0,
            })
          );

          const dialogRef = this.dialog.open(SelectAutoridadDialogComponent, {
            width: '560px',
            height: '650px',
            maxHeight: '80vh',
            data: { autoridades: listaEmpleadosDisponibles },
          });

          dialogRef.afterClosed().subscribe({
            next: (empleadoSeleccionado: AutoridadInicial) => {
              if (empleadoSeleccionado && empleadoSeleccionado.idAutoridad) {
                this.autoridadesDelDiaService
                  .agregarAutoridad(
                    empleadoSeleccionado.idAutoridad,
                    this.idSorteo
                  )
                  .subscribe({
                    next: (resRCode: number) => {
                      if (resRCode === 1) {
                        const nuevaAutoridad: AutoridadInicial =
                          empleadoSeleccionado;
                        this.empleadosSeleccionados.push(nuevaAutoridad);

                        this.dataSourceAut = new MatTableDataSource(
                          this.empleadosSeleccionados
                        );
                      } else {
                        this.utilsService.openSnackBar(
                          'No se pudo lograr de agregar la autoridad.'
                        );
                      }
                    },
                    error: (err) => {
                      this.utilsService.openSnackBar(
                        'Error al agregar autoridad: ' + err
                      );
                    },
                  });
              }
            },
            error: (err) => {
              this.utilsService.openSnackBar(
                'Error al cerrar el diálogo: ' + err
              );
            },
          });
        } else {
          this.utilsService.openSnackBar('No hay empleados disponibles.');
        }
      },
      error: (err) => {
        this.utilsService.openSnackBar(
          'Error al obtener los empleados: ' + err
        );
      },
    });
  }
  eliminarAut(row: AutoridadInicial) {
    this.autoridadesDelDiaService
      .eliminarAutoridad(this.idSorteo, row.idAutoridad)
      .subscribe({
        next: (resRCode: number) => {
          if (resRCode == 1) {
            this.empleadosSeleccionados = this.empleadosSeleccionados.filter(
              (e) => e.idAutoridad !== row.idAutoridad
            );
            this.dataSourceAut = new MatTableDataSource(
              this.empleadosSeleccionados
            );
            this.utilsService.openSnackBar(
              'Se elimino correctamente la autoridad.'
            );
          } else {
            this.utilsService.openSnackBar(
              'No se pudo lograr eliminar la autoridad.'
            );
          }
        },
        error: (err) => {
          this.utilsService.openSnackBar(
            'Error eliminando la autoridad: ' + err
          );
        },
      });
  }
}
