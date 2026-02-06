import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface DatosSorteoConfirmacion {
  titulo: string;
  mensajeDetalle: string;
  juegoDesc: string;
  nrosorteo: string | number;
  fecha: string;
}

@Component({
  selector: 'app-publicar-extracto-dialog',
  templateUrl: './publicar-extracto-dialog.component.html',
  styleUrls: ['./publicar-extracto-dialog.component.css']
})
export class PublicarExtractoDialogComponent {

  constructor(
    public dialogRef: MatDialogRef<PublicarExtractoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DatosSorteoConfirmacion
  ) {}

  cerrar(resultado: number): void {
    this.dialogRef.close(resultado);
  }
}