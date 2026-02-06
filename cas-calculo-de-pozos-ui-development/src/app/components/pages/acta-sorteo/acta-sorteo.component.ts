import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { ActaSorteoService } from 'src/app/services/acta-sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';
import { ActaSorteo } from 'src/app/interfaces/acta-sorteo';

@Component({
  selector: 'app-acta-sorteo',
  templateUrl: './acta-sorteo.component.html',
  styleUrls: ['./acta-sorteo.component.css'],
})
export class ActaSorteoComponent implements OnInit {
  columnasAMostrar: string[] = [
    'producto',
    'nroSorteo',
    'fechaDisplay',
    'descEstadoSorteo',
  ];
  dataSource!: MatTableDataSource<ActaSorteo>;
  btnImprimir!: boolean;
  idSorteo: string = '';
  loading: boolean = true;
  constructor(
    private actaSorteoService: ActaSorteoService,
    private utilsService: UtilsService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.verActasAModificar();
  }

  async verActasAModificar() {
    this.actaSorteoService.obtenerActasAModificar().subscribe((response) => {
      this.dataSource = new MatTableDataSource(response);
      this.loading = false;
    });
  }

  elegirSorteo(row: ActaSorteo) {
    localStorage.setItem('HAY-ACTA', JSON.stringify(row));
    this.actaSorteoService
      .actualizarActa(row.idSorteo,row.idActa)
      .subscribe((response) => {
        localStorage.setItem('ACTA-SORTEO', JSON.stringify(response[0]));
        if (row.cod_estado_sorteo === '6') {
          this.obtenerSorteoMaletines(row);
        } else {
          this.btnImprimir = true;
          this.idSorteo = row.idSorteo;
        }
      });
  }

  obtenerSorteoMaletines(sorteo: ActaSorteo) {
    this.actaSorteoService
      .actualizarSorteoMaletin(sorteo.idSorteo)
      .subscribe((response) => {
        localStorage.setItem('MALETINES-SORTEO', JSON.stringify(response));
        this.router.navigate(['sorteo-modificar'], {
          relativeTo: this.route.parent,
        });
      });
  }

  mostrarReporte() {
    let url: string =
      'http://devjasper.i2tsa.com.ar/Generar_Reportes.php?orientacion=P&ruta_reporte=/ExtractosDigitales/Reports/ActaSorteo&formato=PDF&param_sorteo=' +
      this.idSorteo +
      '&param_usr=' +
      this.utilsService.getLS('USERID');
    window.open(url);
  }
}
