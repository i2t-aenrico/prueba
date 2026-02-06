import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { SorteoHeader } from 'src/app/components/pages/sorteo-iniciado/sorteo-iniciado.component';
import { Sorteo } from 'src/app/interfaces/sorteo';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';

@Injectable({
  providedIn: 'root'
})
export class SorteoStateService {
  private sorteoActualSource = new BehaviorSubject<SorteoNavbar | null>(null);
  sorteoActual$ = this.sorteoActualSource.asObservable();

  private sorteoSeguimientoSource = new BehaviorSubject<SorteoHeader | null>(null);
  sorteoSeguimiento$ = this.sorteoSeguimientoSource.asObservable();

  private actualizarNavbarSource = new Subject<void>();
  actualizarNavbar$ = this.actualizarNavbarSource.asObservable();

  constructor() { }


  setSorteoActual(sorteo: SorteoNavbar) {
    this.sorteoActualSource.next(sorteo);
  }

  getSorteoActual() {
    return this.sorteoActualSource.value;
  }

  setSorteoActualSeguimiento(sorteo: SorteoHeader){
  this.sorteoSeguimientoSource.next(sorteo);
  sessionStorage.setItem('sorteo_seguimiento', JSON.stringify(sorteo));
}

  cargarSeguimientoDesdeStorage() {
    const s = sessionStorage.getItem('sorteo_seguimiento');
    if (s) {
      this.sorteoSeguimientoSource.next(JSON.parse(s));
    }
  }

  getSorteoActualSeguimiento() {
    return this.sorteoSeguimientoSource.value;
  }

  solicitarActualizacion() {
    this.actualizarNavbarSource.next();
  }
}
