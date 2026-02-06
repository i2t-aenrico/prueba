import { Injectable } from '@angular/core';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from '../utils.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ExtraccionSorteoDetalle } from '../extraccion/extraccion.service';
import { map, Observable } from 'rxjs';
import { ResponseModel } from 'src/app/interfaces/response-model';

@Injectable({
  providedIn: 'root'
})

export class BitacoraServiceService {
  preUrl: string;

  constructor(private http: HttpClient, private utilsService: UtilsService, private appConfig: AppConfig) { 
    this.preUrl = this.appConfig.getConfig('api_url_extractos');
  }

  verCfgSorteoModoExtraccion(body: string): Observable<SorteoModoS[]>{
      const headers = new HttpHeaders({
        'Content-Type': 'application/json'
      });
      let query = "VerCfgSorteo";
      let url = this.preUrl + 'api/proc/'  +query;
      return this.http.post<ResponseModel<SorteoModoS[]>>(url, body, {headers}).pipe(
        map(
          (res: ResponseModel<SorteoModoS[]>) => {
            if(res.returnset[0].RCode === 1){
              return res.dataset;
            }
            else{
              this.utilsService.openSnackBar("Error obteniendo las extraccion manual activa");
              return [];
            }
          }
        )
      );
    }

  // Método que obtiene y mapea los datos del sorteo para la UI
  obtenerDatosSorteoMapeados(body: string): Observable<BitacoraDatos> {
    return this.verCfgSorteoModoExtraccion(body).pipe(
      map((res: SorteoModoS[]) => {
        if (res && res.length > 0) {
          const data = res[0];
          return {
            sorteo: {
              numero: data.NroSorteo,
              categoria: data.Producto,
              fecha: data.Fecha_Sorteo,
              estado: data.DescLarga_Estado_Sorteo,
              apuestas: 0,
              ganadoresTotal: 0
            },
            proximoSorteo: {
              numero: data.Proximo_Sorteo ? parseInt(data.Proximo_Sorteo) : 0,
              fecha: data.FH_Proximo_Sorteo || '',
              pozoEstimado: 0
            },
            horaSorteo: data.Hora_Sorteo
          };
        }
        return null as any;
      })
    );
  }

  obtenerTiposDocumentos(body: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    // let query = "DocumetosGet";
    let url = this.preUrl + 'api/proc/SP_SOR_TiposDocumentosGet';

    return this.http.post<ResponseModel<any[]>>(url, body, {headers}).pipe(
      map((res: ResponseModel<any[]>) => {
        if (res && res.returnset && res.returnset[0] && res.returnset[0].RCode === 1) {
          return res.dataset || [];
        } else {
          this.utilsService.openSnackBar("No se encontraron tipos de documentos.");
          return [];
        }
      })
    );
  }

  obtenerDocumentos(body: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    let url = this.preUrl + 'api/proc/SP_SOR_DocumentosGet';

    return this.http.post<ResponseModel<any[]>>(url, body, {headers}).pipe(
      map((res: ResponseModel<any[]>) => {
        if (res && res.returnset && res.returnset[0] && res.returnset[0].RCode === 1) {
          console.warn(res.dataset);
          return res.dataset || [];
        } else {
          this.utilsService.openSnackBar("No se encontraron tipos de documentos.");
          return [];
        }
      })
    );
  }

  subirDocumentos(body: string){
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    let url = this.preUrl + 'api/proc/SP_SOR_DocumentosPut';

    return this.http.post<ResponseModel<any[]>>(url, body, {headers}).pipe(
      map((res: ResponseModel<any[]>) => {
        if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
          this.utilsService.openSnackBar('Documento subido correctamente.');
          return res.returnset[0].RCode;
        } else {
          this.utilsService.openSnackBar("No se pudo subir el documento.");
          return [];
        }
      })
    );
  }

}

// Interfaces para los datos mapeados
export interface BitacoraDatos {
  sorteo: SorteoUI;
  proximoSorteo: ProximoSorteoUI;
  horaSorteo: string;
}

export interface SorteoUI {
  numero: number;
  categoria: string;
  fecha: string;
  estado: string;
  apuestas: number;
  ganadoresTotal: number;
}

export interface ProximoSorteoUI {
  numero: number;
  fecha: string;
  pozoEstimado: number;
}

export interface SorteoModoS {
  Cod_Estado_Sorteo: string;
  DescLarga_Estado_Sorteo: string;
  Desc_Estado_Sorteo: string;
  Estado_Proceso: string;
  FH_Proximo_Sorteo: string;
  Fecha_Sorteo: string;
  Hora_Sorteo: string;
  NroSorteo: number;
  Prescripcion: string;
  Producto: string;
  Proximo_Sorteo: string;
  idProducto: number;
  idSorteo: string;
}
