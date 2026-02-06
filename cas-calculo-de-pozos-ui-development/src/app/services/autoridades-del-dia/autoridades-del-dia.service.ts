import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from '../utils.service';
import { map, Observable } from 'rxjs';
import { LoginService } from '../login.service';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { Autoridad, AutoridadInicial } from 'src/app/interfaces/empleado';

@Injectable({
  providedIn: 'root',
})
export class AutoridadesDelDiaService {
  token: string;
  preUrl: string;
  preUrldevCas: string;
  preUrlExtractos: string;
  constructor(
    private _configService: AppConfig,
    private http: HttpClient,
    private _utilsService: UtilsService,
    private _loginService: LoginService
  ) {
    this.preUrl = this._configService.getConfig('autoridades_api_url');
    this.preUrldevCas = this._configService.getConfig('api_dev_cas');
    this.preUrlExtractos = this._configService.getConfig('api_url_extractos');
  }

  obtenerEmpleados(idSorteo: string): Observable<Autoridad[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    let jsbody: string = JSON.stringify({
      Par_Modo: 'G',
      Par_Sorteo: idSorteo,
      Par_Autoridad: '0',
      Par_usuario: this._utilsService.getLS('USERID'),
    });

    const query = 'AutoridadesSorteo';
    const url = this.preUrlExtractos + 'api/proc/' + query;
    return this.http
      .post<ResponseModel<Autoridad>>(url, jsbody, { headers })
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
  obtenerAgenda(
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

  eliminarAutoridad(idSorteo: string, idAutoridad: string): Observable<number> {
    const headers = new HttpHeaders({
      'x-access-token': this._utilsService.getLS('TOKEN'),
      'Content-Type': 'application/json',
    });

    let jsbody: string = JSON.stringify({
      Par_Modo: 'D',
      Par_Sorteo: idSorteo,
      Par_Autoridad: idAutoridad,
      Par_usuario: this._utilsService.getLS('USERID'),
    });
    const query = 'AutoridadesSorteo';
    let url = this.preUrlExtractos + 'api/proc/' + query;
    return this.http.post<ResponseModel<number>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<number>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return res.returnset[0].RCode;
        } else {
          this._utilsService.openSnackBar(
            'Error al eliminar:' + res.returnset[0].RTxt
          );
          return res.returnset[0].RCode;
        }
      })
    );
  }
  agregarAutoridad(idAutoridad: string, idSorteo: string): Observable<number> {
    const headers = new HttpHeaders({
      'x-access-token': this._utilsService.getLS('TOKEN'),
      'Content-Type': 'application/json',
    });
    let jsbody: string = JSON.stringify({
      Par_Modo: 'I',
      Par_Sorteo: idSorteo,
      Par_Autoridad: idAutoridad,
      Par_usuario: this._utilsService.getLS('USERID'),
    });
    const query = 'AutoridadesSorteo';
    let url = this.preUrlExtractos + 'api/proc/' + query;
    return this.http.post<ResponseModel<number>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<number>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          this._utilsService.openSnackBar('Se agrego autoridad correctamente');
          return res.returnset[0].RCode;
        } else {
          this._utilsService.openSnackBar(
            'Error al agregar:' + res.returnset[0].RTxt
          );
          return res.returnset[0].RCode;
        }
      })
    );
  }
}
