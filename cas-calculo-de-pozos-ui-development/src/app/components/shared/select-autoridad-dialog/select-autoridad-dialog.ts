import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSelectChange } from '@angular/material/select';
import { MatTableDataSource } from '@angular/material/table';
import { AutoridadInicial } from 'src/app/interfaces/empleado';

@Component({
  selector: 'app-select-autoridad-dialog',
  templateUrl: './select-autoridad-dialog.html',
  styleUrls: ['./select-autoridad-dialog.css'],
})
export class SelectAutoridadDialogComponent {
  displayedColumns: string[] = ['autoridad', 'cargo'];
  dataSourceAutoridades = new MatTableDataSource<AutoridadInicial>();
  dataAutoridades: AutoridadInicial[] = [];

  dataCargos: string[] = [
    'Ninguno',
    'Autoridad de Sorteo',
    'Auxiliar',
    'Escribano/a c/ Reg.Esp.',
  ];
  constructor(
    public dialogRef: MatDialogRef<SelectAutoridadDialogComponent>,
    @Inject(MAT_DIALOG_DATA)
    private autoridadesRecibidas: { autoridades: AutoridadInicial[] }
  ) {
    this.dataSourceAutoridades = new MatTableDataSource<AutoridadInicial>(
      this.autoridadesRecibidas.autoridades
    );
    this.dataAutoridades = this.autoridadesRecibidas.autoridades;
  }
  onClose(): void {
    this.dialogRef.close();
  }
  aplicarFiltroBusqueda(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSourceAutoridades.filter = filterValue.trim().toLowerCase();
  }
  get AutoridadInicial():AutoridadInicial[]{
    return this.dataAutoridades;
  }
  aplicarFiltroCargo(event: MatSelectChange) {
    const valorSeleccionado = event.value;
    const listaAutoridadesOriginal:AutoridadInicial[]=this.AutoridadInicial;

    if(valorSeleccionado=='Ninguno'){
        this.dataSourceAutoridades=new MatTableDataSource(listaAutoridadesOriginal);
    }

    this.dataSourceAutoridades = new MatTableDataSource<AutoridadInicial>(
      this.dataAutoridades.filter((autoridad) =>
        autoridad.cargo.includes(valorSeleccionado)
      )
    );


  }
}
