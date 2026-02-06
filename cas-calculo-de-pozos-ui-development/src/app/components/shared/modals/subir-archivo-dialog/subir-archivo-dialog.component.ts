import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { BitacoraServiceService } from 'src/app/services/bitacora/bitacora.service';

@Component({
  selector: 'app-subir-archivo-dialog',
  templateUrl: './subir-archivo-dialog.component.html',
  styleUrls: ['./subir-archivo-dialog.component.css']
})
export class SubirArchivoDialogComponent {
  fileName: string = '';
  tipos: any[] = [];
  selectedTipo: any = null;
  file: File | null = null;

  constructor(
    public dialogRef: MatDialogRef<SubirArchivoDialogComponent>,
    private _bitacoraService: BitacoraServiceService,
    @Inject(MAT_DIALOG_DATA) public data: { tipos: any[] }
  ) {
    this.tipos = (data && data.tipos) ? data.tipos : [];
  }

  get esValido(): boolean {
    return this.selectedTipo !== null && this.file !== null;
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.file = file;
      this.fileName = file.name;
    }
  }

  onConfirmar() {
    const tipoId = this.selectedTipo ? (this.selectedTipo.id_tipodocumento || this.selectedTipo.id || null) : null;
    this.dialogRef.close({ tipo: this.selectedTipo, tipoId: tipoId, file: this.file });
  }

  onCancelar() {
    this.dialogRef.close(null);
  }
}
