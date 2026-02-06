import { Component, OnDestroy, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { SorteoParametros } from 'src/app/interfaces/sorteo-parametros';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';

@Component({
  selector: 'app-parametros-sorteo',
  templateUrl: './parametros-sorteo.component.html',
  styleUrls: ['./parametros-style.css']
})
export class ParametrosSorteoComponent implements OnInit, OnDestroy {

  parametros: SorteoParametros | null = null;
  loading: boolean = true;
  private destroy$ = new Subject<void>();
  modoEdicion = false;

  constructor(
    private location: Location,
    private sorteoService: SorteoService,
    private sorteoStateService: SorteoStateService
  ) { }

  ngOnInit(): void {
    this.sorteoStateService.sorteoActual$
      .pipe(
        takeUntil(this.destroy$),
        filter((sorteo): sorteo is SorteoNavbar => sorteo !== null)
      )
      .subscribe(sorteoActual => {
        this.cargarParametros(sorteoActual.idjuego, sorteoActual.nrosorteo);
      });
  }

  cargarParametros(productoId: number, sorteoNro: number): void {
    this.loading = true;
    this.parametros = null;
    
    //this.sorteoService.getParametrosSorteo(13, 1317)
    //this.sorteoService.getParametrosSorteo(4, 3300)
    this.sorteoService.getParametrosSorteo(productoId, sorteoNro)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (datos) => {
          this.parametros = datos;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error en el componente de parámetros:', err);
          this.loading = false;
        }
      });
  }

  activarModoEdicion(): void {
    this.modoEdicion = true;
  }

  guardarCambios(): void {
    this.modoEdicion = false;
  }

  cancelarEdicion(): void {
    this.modoEdicion = false;
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  volver(): void {
    this.location.back();
  }
}