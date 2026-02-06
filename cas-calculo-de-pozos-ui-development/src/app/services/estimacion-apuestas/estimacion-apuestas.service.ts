import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from '../utils.service';
import { map, Observable } from 'rxjs';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { Apuesta } from 'src/app/interfaces/apuesta';
import { Producto } from 'src/app/interfaces/producto';
import { Pozos } from 'src/app/interfaces/pozos';
import { PozoEstimado } from 'src/app/interfaces/pozo-estimado';
export interface PozoEscenarioDTO {
  nro_sorteo: number;
  escenario: string;
  apuestas_estimadas: number;
  modalidad_desc: string;
  premio_desc: string;
  pozo_resultante: number;
}

export interface PozoN1 {
  producto: string;
  nrosorteo: number;
  fechaSorteo: string;
  horaSorteo: string;
  sorteoN1: number;
  apuestas: number;
  apuestas_n_mas1: number | null;
  apuestas_n_mas2: number | null;
  asegurado: number;
  base_sorteo_mas_2: number;
  cant_ganadores: number | null;
  cifras_a_redondear: number;
  de_premio: string;
  dec_sorteo: number;
  idpremio: number;
  inc_sorteo_mas_2: number;
  modalidad: string;
  noventaporciento_inc_sorteo_mas_1: number;
  orden_modalidad: number;
  orden_premio: string;
  porc_dist_pozo_premio: number;
  porc_dist_pozos_premios: number;
  porc_dist_recaudacion: number;
  porc_vta_nominal: number;
  resto_sorteo: number;
  valor_apuesta_parcial: number;
}
import { PozosEscenarios } from 'src/app/interfaces/pozos-escenarios';
@Injectable({
  providedIn: 'root',
})
export class EstimacionApuestasService {
  urlDevCas: string;
  urlJasper: string 
  constructor(
    private configService: AppConfig,
    private http: HttpClient,
    private utilsService: UtilsService
  ) {
    this.urlDevCas = this.configService.getConfig('api_dev_cas');
    this.urlJasper = this.configService.getConfig('jasper_url');
  }
  obtenerHistorialApuestas(
    idJuego: number,
    idUsuario: string
  ): Observable<Apuesta[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimado';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'APUESTAS',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: 0,
      Par_Apuestas: 0,
      Par_PozoEstimado: 0,
    });

    return this.http
      .post<ResponseModel<Apuesta[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<Apuesta[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  obtenerEstimacionApuesta(
    idJuego: number,
    nroSorteo: number,
    idUsuario: string
  ): Observable<string> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimado';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'GETAPP',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Apuestas: 0,
      Par_PozoEstimado: 0,
    });
    return this.http.post<ResponseModel<string>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<string>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return res.returnset[0].RId;
        } else {
          this.utilsService.openSnackBar(res.returnset[0].RTxt);
          return '0';
        }
      })
    );
  }

  obtenerProductos(): Observable<Producto[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const params = new HttpParams()
      .set('sor_categoria_juego_id_c', 'eq[4]')
      .set('habilitado', 'eq[0]');

    let query = 'api/VerProductos';
    let url = this.urlDevCas + query;

    return this.http
      .get<ResponseModel<Producto[]>>(url, { headers, params })
      .pipe(
        map((res: ResponseModel<Producto[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  insertarApuestaEstimada(
    idJuego: number,
    nroSorteo: number,
    apuestaEstimada: number,
    idUsuario: string
  ): Observable<void> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimado';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'SAVAPP',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Apuestas: apuestaEstimada,
      Par_PozoEstimado: 0,
    });
    return this.http.post<ResponseModel<void>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<void>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return this.utilsService.openSnackBar('Guardado exitosamente');
        } else {
          return this.utilsService.openSnackBar(res.returnset[0].RTxt);
        }
      })
    );
  }

  obtenerPozoFuturo(idJuego: number,idUsuario: string): Observable<PozosEscenarios[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimadoSimulacion';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'ESCENARIOS',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: null,
      Par_Apuestas: 0,
      Par_PozoEstimado: 0,
    });

    return this.http.post<ResponseModel<PozosEscenarios[]>>(url, jsbody, { headers }).pipe(

      map((res: ResponseModel<PozosEscenarios[]>) => {

        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return res.dataset;
        } else {
          this.utilsService.openSnackBar(res.returnset[0].RTxt);
          return [];
        }

      })
    );
  }

  obtenerPozoN1(idJuego: number, nroSorteo:number, idUsuario: string): Observable<Pozos[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimadoSimulacion';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'PRUEBA',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Apuestas: 0,
      Par_PozoEstimado: 0,
    });

    return this.http.post<ResponseModel<Pozos[]>>(url, jsbody, { headers }).pipe(

      map((res: ResponseModel<Pozos[]>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return res.dataset;
        } else {
          this.utilsService.openSnackBar(res.returnset[0].RTxt);
          return [];
        }

      })
    );
  }



  obtenerPozoActual(idJuego: number,idUsuario: string, nroSorteo: number): Observable<PozoEstimado[]> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimado';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'POZOS',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Apuestas: 0,
      Par_PozoEstimado: 0,
    });

    return this.http.post<ResponseModel<PozoEstimado[]>>(url, jsbody, { headers }).pipe(

      map((res: ResponseModel<PozoEstimado[]>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return res.dataset;
        } else {
          this.utilsService.openSnackBar(res.returnset[0].RTxt);
          return [];
        }

      })
    );
  }

  obtenerPozoObjetivo(idJuego: number, nroSorteo: number, idUsuario: string): Observable<string> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimado';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'GETPOZ',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Apuestas: 0,
      Par_PozoEstimado: 0,
    });
    return this.http.post<ResponseModel<string>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<string>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return res.returnset[0].RId;
        } else {
          this.utilsService.openSnackBar(res.returnset[0].RTxt);
          return '0';
        }
      })
    );
  }

  guardarPozoObjetivo(idJuego: number, nroSorteo: number, idUsuario: string,pozoObjetivo:number): Observable<void> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let query = 'api/proc/PozoEstimado';
    let url = this.urlDevCas + query;

    let jsbody: string = JSON.stringify({
      Par_Modo: 'SAVPOZ',
      Par_Usuario: idUsuario,
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Apuestas: 0,
      Par_PozoEstimado: pozoObjetivo,
    });
    return this.http.post<ResponseModel<void>>(url, jsbody, { headers }).pipe(
      map((res: ResponseModel<void>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          return this.utilsService.openSnackBar('Guardado exitosamente');
        } else {
          return this.utilsService.openSnackBar(res.returnset[0].RTxt);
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
