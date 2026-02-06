import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';

export interface SelectorSorteoDialogData {
  sorteos: SorteoNavbar[];
  sorteoSeleccionadoId?: string;
}

export interface SelectorSorteoDialogResult {
  sorteo: SorteoNavbar;
  accion: 'consulta' | 'edicion';
}

@Component({
  selector: 'app-selector-sorteo-dialog',
  templateUrl: './selector-sorteo-dialog.component.html',
  styleUrls: ['./selector-sorteo-dialog.component.css']
})
export class SelectorSorteoDialogComponent implements OnInit {

  sorteos: SorteoNavbar[] = [];
  sorteoSeleccionado: SorteoNavbar | null = null;
  cargando: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<SelectorSorteoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SelectorSorteoDialogData,
    private sorteoService: SorteoService,
    private utilsService: UtilsService
  ) {}

  ngOnInit(): void {
    this.cargando = true;
    this.obtenerSorteosDia();
  }

  onSorteoChange(sorteoId: string): void {
    this.sorteoSeleccionado = this.sorteos.find(s => s.id === sorteoId) || null;
  }

  confirmar(): void {
    if (!this.sorteoSeleccionado) return;

    const accion = this.sorteoSeleccionado.tieneBitacora ? 'consulta' : 'edicion';
    
    this.dialogRef.close({
      sorteo: this.sorteoSeleccionado,
      accion: accion
    } as SelectorSorteoDialogResult);
  }

  cancelar(): void {
    this.dialogRef.close(null);
  }

  getEstadoClass(estado: string): string {
    switch (estado.toLowerCase()) {
      case 'finalizado':
        return 'estado-finalizado';
      case 'en curso':
        return 'estado-en-curso';
      case 'pendiente':
        return 'estado-pendiente';
      default:
        return '';
    }
  }

  async obtenerSorteosDia() {
      const response = (await firstValueFrom(
        this.sorteoService.getSorteosDia(true)
      )) as ResponseModel<SorteoNavbar[]>;
      
      this.cargando = false;
      
      if (response.returnset[0].RCode === -6003) {
        this.utilsService.openSnackBar(
          'Token expirado, por favor vuelva a iniciar sesión'
        );
        this.utilsService.goToLogin('/sorteo-dia');
      } else if (response.returnset[0].RCode !== 1) {
        this.utilsService.openSnackBar(response.returnset[0].RTxt);
      } else {
        if (response.dataset.length > 0) {
          this.sorteos = response.dataset.map(s => ({
            ...s,
            tieneBitacora: false
          }));
        } else {
          this.utilsService.openSnackBar('No hay sorteos para mostrar');
        }
      }
    }
}
