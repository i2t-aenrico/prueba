import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ActaSorteo } from 'src/app/interfaces/acta-sorteo';
import { MaletinDisponible } from 'src/app/interfaces/maletin-disponible';
import { Uso } from 'src/app/interfaces/uso';
import { ActaSorteoService } from 'src/app/services/acta-sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';

@Component({
  selector: 'app-maletin-crear',
  templateUrl: './maletin-crear.component.html',
  styleUrls: ['./maletin-crear.component.css'],
})
export class MaletinCrearComponent implements OnInit {
  private actaSorteo: ActaSorteo;
  nombreBoton!: string;
  maletinesDisponibles!: MaletinDisponible[];
  listaUsos!: Uso[];
  selectedUso!: string;
  selectedMaletinDesc!: number;
  forma: FormGroup = new FormGroup({
    selectedMaletinDesc: new FormControl(''),
  });

  datos = {
    maletin: this.maletin.malId,
    uso: this.maletin.uso,
    precRetirado: this.maletin.msr_precinto_retirado,
    precColocado: this.maletin.msr_precinto_colocado,
  };

  constructor(
    private actaSorteoService: ActaSorteoService,
    @Inject(MAT_DIALOG_DATA) public maletin: any,
    private utilsService: UtilsService
  ) {}

  ngOnInit(): void {
    this.selectedUso = this.maletin.uso;


    this.listaUsos = this.maletin.usos.filter((uso: any) => {
      return uso.valor !== this.selectedUso;
    });

    this.maletinesDisponibles = this.maletin.maletines;
    this.maletin.hayDatos
      ? (this.nombreBoton = 'Actualizar Maletin')
      : (this.nombreBoton = 'Incorporar');
    this.selectedMaletinDesc = Number(this.maletin.malDesc);
    this.forma.controls['selectedMaletinDesc'].setValue(this.maletin.malDesc);
  }

  async maletinCreate() {
    let modo = 'I';
    let maletinSorteo = '';
    if (this.maletin.hayDatos) {
      modo = 'U';
      maletinSorteo = this.maletin.malSorId;
    }
    const jsbody = {
      Par_Modo: modo,
      Par_Sorteo: this.maletin.idSorteo,
      Par_Acta: this.maletin.idActa,
      Par_MaletinSorteo: maletinSorteo,
      Par_Maletin: this.datos.maletin,
      Par_Uso: this.selectedUso,
      Par_PrecRetirado: Number(this.datos.precRetirado),
      Par_PrecColocado: Number(this.datos.precColocado),
      Par_usuario: this.utilsService.getLS('USERID'),
    };
    this.actaSorteoService
      .hacerMaletin(JSON.stringify(jsbody))
      .subscribe(() => {
        if (this.maletin.hayDatos) {
          this.utilsService.openSnackBar('Maletin actualizado con exito.');
        } else {
          this.utilsService.openSnackBar('Maletin creado con exito.');
        }
      });
  }
}
