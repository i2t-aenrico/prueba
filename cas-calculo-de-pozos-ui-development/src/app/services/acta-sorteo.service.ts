import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AppConfig } from '../app.config';
import { UtilsService } from './utils.service';
import { Uso } from '../interfaces/uso';
import { ResponseModel } from '../interfaces/response-model';
import { ActaInfo } from '../interfaces/acta-info';
import { MaletinDisponible } from '../interfaces/maletin-disponible';
import { ActaSorteo } from '../interfaces/acta-sorteo';
import { Maletin } from '../interfaces/maletin';
import { AutoridadInicial } from '../interfaces/empleado';

export interface Escribano {
  autoridad: string;
  car_cargo: string;
  car_orden: number;
  cargo: string;
  id: string;
}

@Injectable({
  providedIn: 'root',
})
export class ActaSorteoService {
  urlDevCas: string = this.appConfig.getConfig('api_dev_cas');
  jasperUrl: string = this.appConfig.getConfig('jasper_url');
  preUrlExtractos:string = this.appConfig.getConfig('api_url_extractos');

  constructor(
    private http: HttpClient,
    private appConfig: AppConfig,
    private _utilsService: UtilsService
  ) {}

  obtenerActasAModificar(): Observable<ActaSorteo[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = 'api/proc/HayActaAModificar';
    let url = this.urlDevCas + query;
    let jsbody: string = JSON.stringify({
      Par_Usuario: this._utilsService.getLS('USERID')!,
    });
    return this.http
      .post<ResponseModel<ActaSorteo[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<ActaSorteo[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this._utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  hacerActaSorteo(jsbody: string, modo: string): Observable<[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = 'api/proc/ActasSorteo';
    let url = this.urlDevCas + query;
    return this.http.post<ResponseModel<[]>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<[]>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          switch (modo) {
            case 'U':
              this._utilsService.openSnackBar('Acta actualizada correctamente');
              break;
            default:
              this._utilsService.openSnackBar('OK');
              break;
          }
          return res.dataset;
        } else {
          this._utilsService.openSnackBar(res.returnset[0].RTxt);
          return [];
        }
      })
    );
  }

  hacerMaletin(jsbody: string): Observable<Uso[] | MaletinDisponible[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = 'api/proc/MaletinesSorteo';
    let url = this.urlDevCas + query;
    return this.http
      .post<ResponseModel<Uso[] | MaletinDisponible[]>>(url, jsbody, {
        headers,
      })
      .pipe(
        map((res: ResponseModel<Uso[] | MaletinDisponible[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this._utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  actualizarActa(idSorteo: string, idActa: string): Observable<ActaInfo[]> {
    const jsbody = JSON.stringify({
      Par_Modo: 'G',
      Par_Sorteo: idSorteo,
      Par_Acta: idActa,
      Par_Siendo: '',
      Par_PrcRet: 0,
      Par_PrcCol: 0,
      Par_Escribano: '',
      Par_Observaciones: '',
      Par_usuario: this._utilsService.getLS('USERID'),
    });
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = 'api/proc/ActasSorteo';
    let url = this.urlDevCas + query;
    return this.http
      .post<ResponseModel<ActaInfo[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<ActaInfo[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this._utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  actualizarSorteoMaletin(idSorteo: string): Observable<Maletin[]> {
    let jsbody = {
      Par_Modo: 'M',
      Par_Sorteo: idSorteo,
      Par_Acta: '',
      Par_Siendo: '',
      Par_Observaciones: '',
      Par_usuario: this._utilsService.getLS('USERID'),
    };
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = 'api/proc/ActasSorteo';
    let url = this.urlDevCas + query;

    return this.http
      .post<ResponseModel<Maletin[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<Maletin[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this._utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  obtenerEscribano(
    nroSorteo: number,
    idJuego: number
  ): Observable<AutoridadInicial[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    let jsbody: string = JSON.stringify({
      Par_Modo: 'A',
      Par_Jurisdiccion: 0,
      Par_sorteo: nroSorteo,
      Par_producto: idJuego,
    });
    const query = 'VerCfgSorteo';
    const url = this.preUrlExtractos + 'api/proc/' + query;
    return this.http
      .post<ResponseModel<AutoridadInicial[]>>(url, jsbody, { headers })
      .pipe(
        map((res: any) => {
          if (
            res.returnset[0].RCode == 1 &&
            res.returnset[0].RTxt == 'OK' &&
            res.dataset.length != 0
          ) {
            return res.dataset;
          } else {
            this._utilsService.openSnackBar('Error:' + res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  mostrarReporte(idSorteo: string) {
    const url: string =
      this.jasperUrl +
      '&ruta_reporte=/ExtractosDigitales/Reports/ActaSorteo&formato=PDF&param_sorteo=' +
      idSorteo +
      '&param_usr=' +
      this._utilsService.getLS('USERID');
    window.open(url);
  }

  confirmarSorteo(producto: number, sorteo: number) {
    let jsbody = {
      Par_Producto: producto,
      Par_Sorteo: sorteo,
      Par_NuevoEstado: '6',
      Par_Md5Manual: '',
    };
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = 'api/proc/ActEstadoSorteo';
    let url = this.urlDevCas + query;

    return this.http.post<ResponseModel<[]>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<[]>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return [];
        } else {
          this._utilsService.openSnackBar(res.returnset[0].RTxt);
          return [];
        }
      })
    );
  }
}
