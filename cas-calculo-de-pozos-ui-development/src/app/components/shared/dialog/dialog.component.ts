import {Component, EventEmitter, Inject, Output} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css']
})
export class DialogComponent {

  @Output() salida = new EventEmitter<any>();

  constructor(public _matDialogRef: MatDialogRef<DialogComponent>,
              @Inject(MAT_DIALOG_DATA) public data: any) {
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
