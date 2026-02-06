import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from '../utils.service';
import { BehaviorSubject, map, Observable } from 'rxjs';
import { Sorteo } from 'src/app/interfaces/sorteo';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { SorteoPremios } from 'src/app/interfaces/sorteo-premios';
import { ParametroSpResponse, SorteoParametros, ColumnaDatos, ColumnaVisual } from 'src/app/interfaces/sorteo-parametros';

@Injectable({
  providedIn: 'root',
})
export class SorteoService {
  preUrlExtractos = this.appConfig.getConfig('api_url_extractos');
  constructor(
    private http: HttpClient,
    private appConfig: AppConfig,
    private utilsService: UtilsService
  ) { }

  getSorteosDia(isChecked: boolean, modo?: string) {
    let fecha = new Date();
    let fechaString: string | null = this.utilsService.dateToStringBD(fecha);
    let parModo: string;
    let parYaSorteados = '';
    if (isChecked) {
      parYaSorteados = 'S';
      parModo = modo || 'EXISTENTES';
    } else {
      parYaSorteados = 'N';
      parModo = 'OpRet';
    }

    let jsbody = JSON.stringify({
      Par_Fecha: fechaString,
      Par_YaSorteados: parYaSorteados,
      Par_Modo: 'EXISTENTES',
    });

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = `api/proc/SorteosDelDia`;
    let url = this.preUrlExtractos + query;
    return this.http.post(url, jsbody, { headers });
  }

  getSorteosDiaExistentes(fecha: string, modo: string, estado: string): Observable<SorteoNavbar[]> {
    let jsbody = JSON.stringify({
      Par_Fecha: fecha,
      Par_YaSorteados: modo,
      Par_Modo: estado,
    });

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    let query = `api/proc/SorteosDelDia`;
    let url = this.preUrlExtractos + query
    return this.http.post<ResponseModel<SorteoNavbar[]>>(url, jsbody, { headers }).pipe(
      map(
        (res: ResponseModel<SorteoNavbar[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK") {
            return res.dataset;
          }
          else {
            this.utilsService.openSnackBar("Error obteniendo el sorteo disponible");
            return [];
          }
        }
      )
    )
  }

  getPremiosEnJuego(
    idProducto: number,
    nroSorteo: number
  ): Observable<ResponseModel<SorteoPremios[]>> {
    const endpoint = 'api/proc/VerCfgSorteo';
    const url = `${this.preUrlExtractos}${endpoint}`;
    const body = {
      Par_Producto: idProducto,
      Par_Sorteo: nroSorteo,
      Par_Modo: 'P',
    };
    return this.http.post<ResponseModel<SorteoPremios[]>>(url, body);
  }

  getParametrosSorteo(
    productoId: number,
    sorteoNro: number
  ): Observable<SorteoParametros | null> {
    const endpoint = 'api/proc/VerCfgSorteo';
    const url = `${this.preUrlExtractos}${endpoint}`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = {
      Par_Producto: productoId,
      Par_Sorteo: sorteoNro,
      Par_Modo: 'R',
    };

    return this.http
      .post<ResponseModel<ParametroSpResponse[]>>(url, body, { headers })
      .pipe(
        map((res) => {
          console.log('--- DATOS CRUDOS RECIBIDOS DEL SP ---', res);
          if (res.returnset[0]?.RCode === 1 && res.dataset?.length > 0) {
            return this.transformarDatosParametros(res.dataset);
          } else {
            const errorMsg =
              res.returnset[0]?.RTxt || 'No fue posible cargar los parámetros.';
            this.utilsService.openSnackBar(errorMsg);
            return null;
          }
        })
      );
  }

  private transformarDatosParametros(datosPlanos: ParametroSpResponse[]): SorteoParametros {
    const producto = datosPlanos[0].producto.toLowerCase();
    let columnasVisuales: ColumnaVisual[] = [];

    const mapearModalidad = (nombreModalidad: string): ColumnaDatos => {
      const datosModalidad = datosPlanos.filter(p => p.modalidad.trim() === nombreModalidad);
      const primerRegistro = datosModalidad[0] || {};
      const registroPrimerPremio = datosModalidad.find(p => p.de_premio.trim() === '1° Premio');
      const registroEstimulo = datosModalidad.find(p => p.de_premio.trim().includes('Estímulo'));

      return {
        titulo: nombreModalidad,
        valorApuesta: primerRegistro.vap_valapu || 0,
        recaudacionNominal: primerRegistro.porc_vta_nominal || 0,
        distribucionRecaudacion: primerRegistro.porc_dist_recaudacion || 0,
        distribucionPremios: primerRegistro.porc_dist_pozos_premios || 0,
        distribucionReserva: primerRegistro.porc_dist_reserva || 0,

        premios: datosModalidad.map(p => ({
          nombre: p.de_premio.trim(),
          porcentaje: p.porc_dist_pozo_premio
        })),

        minimosAsegurados: [
          { nombre: '1er Premio', monto: registroPrimerPremio?.asegurado_minimo_1er_premio || 0 },
          { nombre: 'Estímulo', monto: registroEstimulo?.asegurado_estimulo || 0 }
        ]
      };
    };

    if (producto.includes('quini')) {
      columnasVisuales = [
        {
          titulo: 'Tradicional',
          subColumnas: [
            { ...mapearModalidad('TRADICIONAL PRIMER SORTEO'), titulo: 'El Primero' },
            { ...mapearModalidad('TRADICIONAL LA SEGUNDA DEL QUINI'), titulo: 'La Segunda' }
          ]
        },
        { titulo: 'Revancha', subColumnas: [mapearModalidad('REVANCHA')] },
        { titulo: 'Siempre Sale', subColumnas: [mapearModalidad('SIEMPRE SALE')] }
      ];
    } else if (producto.includes('brinco')) {
      columnasVisuales = [
        {
          titulo: 'Tradicional',
          subColumnas: [mapearModalidad('TRADICIONAL')]
        },
        {
          titulo: 'Junior',
          subColumnas: [mapearModalidad('JUNIOR SIEMPRE SALE')]
        }
      ];
    }

    return {
      producto: datosPlanos[0].producto,
      columnasVisuales: columnasVisuales
    };
  }

  getConfiguracionSorteo( productoId: number, sorteoNro: number  ): Observable<any> {
    const endpoint = 'api/proc/VerCfgSorteo';
    const url = `${this.preUrlExtractos}${endpoint}`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = {
      Par_Producto: productoId,
      Par_Sorteo: sorteoNro,
      Par_Modo: 'S',
    };

    return this.http
      .post<ResponseModel<ParametroSpResponse[]>>(url, body, { headers })
      .pipe(
        map((res) => {
          if (res.returnset[0]?.RCode === 1 && res.dataset?.length > 0) {
            return (res.dataset);
          } else {
            return null;
          }
        })
      );
  }

  
  iniciarSorteo(idJuego:number,idSorteo:number,modalidad:number){
    let jsbody = JSON.stringify({
      Par_Juego: idJuego,
      Par_Sorteo: idSorteo,
      Par_Modalidad: modalidad,
    });
     const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    let query = `api/proc/IniciarSorteo`;
    let url = this.preUrlExtractos + query
    return this.http.post<ResponseModel<SorteoNavbar[]>>(url, jsbody, { headers}).pipe(
      map(
        (res: ResponseModel<SorteoNavbar[]>) => {
          if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
            return res.dataset;
          }
          else{
            this.utilsService.openSnackBar("Error obteniendo el sorteo disponible");
            return [];
          }
        }
      )
    )

  }
}
