import { Injectable } from '@angular/core';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from '../utils.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { ModalidadPremio } from 'src/app/interfaces/modalidad-premio';

@Injectable({
  providedIn: 'root',
})
export class SeleccionEscenarioService {
  urlDevCas: string = this.appConfig.getConfig('api_dev_cas');
  urlJasper: string = this.appConfig.getConfig('jasper_url');
  constructor(
    private http: HttpClient,
    private appConfig: AppConfig,
    private utilsService: UtilsService
  ) {}
  obtenerPremios(
    nroSorteo: number,
    idJuego: number
  ): Observable<ModalidadPremio[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let jsbody = JSON.stringify({
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Modo: 'X',
      Par_Jurisdiccion: '3',
    });

    let query = 'VerCfgSorteo';
    let url = this.urlDevCas + 'api/proc/' + query;

    return this.http
      .post<ResponseModel<ModalidadPremio[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<ModalidadPremio[]>) => {
          if (
            res.returnset[0].RCode === 1 &&
            res.returnset[0].RSQLErrNo === 0 &&
            res.returnset[0].RSQLErrtxt === 'OK' &&
            res.dataset.length > 0
          ) {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }
  imprimirEscenarios(nroSorteo: number, idJuego: number) {
    window.open(
      `${this.urlJasper}ruta_reporte=/ExtractosDigitales/Reports/reporteEscenarios&formato=PDF&param_producto=${idJuego}&param_sorteo=${nroSorteo}`,
      '_blank'
    );
  }
}
