import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-publicar-pozo-dialog',
  templateUrl: './publicar-pozo-dialog.component.html',
  styleUrls: ['./publicar-pozo-dialog.component.css']
})

export class PublicarPozoDialogComponent {
  constructor(
    public _matDialogRef: MatDialogRef<PublicarPozoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    _matDialogRef.disableClose = true;
  }

  onKeyDown(e: KeyboardEvent){
    if (e.key === 'Enter') {
      this._matDialogRef.close(1);
    }

    if (e.key === 'Backspace') {
      this._matDialogRef.close(3);
    }
  }
}
