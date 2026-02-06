import { NgModule } from '@angular/core';
import { DialogComponent } from './dialog/dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { LoadingComponent } from './loading/loading.component';
import { MaletinCrearComponent } from './modals/maletin-crear/maletin-crear/maletin-crear.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { PublicarPozoDialogComponent } from './publicar-pozo-dialog/publicar-pozo-dialog.component';
import { MatListModule } from '@angular/material/list';
import { SelectAutoridadDialogComponent } from './select-autoridad-dialog/select-autoridad-dialog';
import { MatTableModule } from '@angular/material/table';
import { PublicarExtractoDialogComponent } from './publicar-extracto-dialog/publicar-extracto-dialog.component';
import { SubirArchivoDialogComponent } from './modals/subir-archivo-dialog/subir-archivo-dialog.component';

@NgModule({
  declarations: [
    DialogComponent,
    LoadingComponent,
    MaletinCrearComponent,
    PublicarPozoDialogComponent,
    SelectAutoridadDialogComponent,
    PublicarExtractoDialogComponent,
    SubirArchivoDialogComponent,
  ],
  imports: [
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    CommonModule,
    MatToolbarModule,
    MatDialogModule,
    MatListModule,
    MatTableModule,
  ],
  entryComponents: [DialogComponent],
  exports: [MatDialogModule, LoadingComponent, SelectAutoridadDialogComponent],
})
export class SharedModule {}
