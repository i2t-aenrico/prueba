import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfig } from '../app.config';
import { firstValueFrom, map, Observable } from 'rxjs';
import { UtilsService } from './utils.service';
import { ResponseModel } from '../interfaces/response-model';

export interface Auditoria {
  user_id_c: string | null;
  description: string;
  ip: string;
  browser: string;
  device: string;
  programa: string | null;
  tipo_dato: string;
  valor: string | object;
  tipo_accion: string;
  funcion_id_c: string | null;

  name?: string;
  aud_reportes_id_c?: string | null;
  aud_urls_id_c?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuditoriaService {
  urlDevCas: string = this.appConfig.getConfig('api_dev_cas');
  preUrl: string;

  constructor(
    private http: HttpClient,
    private appConfig: AppConfig,
    private _utilService: UtilsService
  ) {

  }

  auditar(data: Auditoria): Observable<Auditoria[]> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const query = 'api/proc/auditoriaINS'
    const url = this.urlDevCas + query;

    return this.http
          .post<ResponseModel<Auditoria[]>>(url, JSON.stringify(data), { headers })
          .pipe(
            map((res: ResponseModel<Auditoria[]>) => {
              if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
                return res.dataset;
              } else {
                this._utilService.openSnackBar(res.returnset[0].RTxt);
                return [];
              }
            })
          );
  }

  async auditarNavegacion(url: string, programa: string | null, idFuncion: string | null): Promise<void> {
      try {
        const data: Auditoria = {
          user_id_c: sessionStorage.getItem('USERID'),
          description: url,
          ip: 'ip',
          browser: window.navigator.userAgent,
          device: this._utilService.obtenerDispositivoDeAcceso(),
          programa: programa,
          tipo_dato: 'acceso',
          valor: new Date().toLocaleString(),
          tipo_accion: 'acceso',
          funcion_id_c: idFuncion
        };

        await firstValueFrom(this.auditar(data));


      } catch (error) {
        console.error('Error al hacer la auditoría de navegación:', error);
      }
  }


  async auditarSeguimiento(
  seguimiento: {topico?: string, codigoJuego?: string, numeroSorteo?: string, error?: string, clientId: string},
  evento: string,
  topicoMensaje?: string
  ): Promise<void> {
    try {
      const partesSeguimiento = [
        seguimiento.topico,
        seguimiento.codigoJuego,
        seguimiento.numeroSorteo
      ];

      const partes = partesSeguimiento.filter(part => part != null);
      const valorFinalSeguimiento = partes.join(', ');
      const descripcion = topicoMensaje ? `${evento} - ${topicoMensaje}` : evento

      const auditoriaData: Auditoria = {
        user_id_c: sessionStorage.getItem('USERID'),
        description: descripcion,
        ip: 'ip',
        browser: window.navigator.userAgent,
        device: this._utilService.obtenerDispositivoDeAcceso(),
        programa:  `Seguimiento_de_sorteo_${seguimiento.clientId}`,
        tipo_dato: seguimiento.topico ? 'juego - emisión' : 'info. juego - sorteo',
        valor: seguimiento.topico ? valorFinalSeguimiento : new Date().toLocaleString(),
        tipo_accion: 'acceso',
        aud_reportes_id_c: '',
        aud_urls_id_c: '',
        funcion_id_c: 'bd7533b7-4be6-eca9-9210-68dfb959ede7'
      };

      await firstValueFrom(this.auditar(auditoriaData));


    } catch (error) {
      console.error('Error en el proceso de auditoría:', error);
    }
  }

}
