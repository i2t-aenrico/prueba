import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DialogComponent } from '../dialog/dialog.component';

@Component({
  selector: 'app-detalle-escenario-dialog',
  templateUrl: './detalle-simulacion-sorteo-dialog.component.html',
  styleUrls: ['./detalle-simulacion-sorteo-dialog.css'],
})
export class DetalleSimulacionSorteoDialog {
  contenidoPozoTotal: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DialogComponent>
  ) {
    this.procesarPozoTotal();
  }

  private procesarPozoTotal(): void {
    try {
      const primerBloque = this.data.contenido?.[0];
      const valor = primerBloque?.mensaje?.[0];

      if (valor) {
        this.contenidoPozoTotal = valor;
      } else {
        this.contenidoPozoTotal = '$ 0';
      }
    } catch {
      this.contenidoPozoTotal = '$ 0';
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.dialogRef.close();
    }
  }
}

