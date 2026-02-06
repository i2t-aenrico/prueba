import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AppConfig } from 'src/app/app.config';
import { UtilsService } from '../utils.service';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { map, Observable } from 'rxjs';
import { ExtraccionActiva } from 'src/app/interfaces/extraccion-activa';
import { ExtractoCabecera, ExtractoImpreso, PremioSorteo, ValorApuesta } from 'src/app/interfaces/publicacion-extracto';
// import { ExtraccionSorteo } from 'src/app/interfaces/extraccion-sorteo';
// import { Sorteo } from 'src/app/interfaces/sorteo';
// import { RestService } from './rest.service';

interface Extracto {
  id: string;
  orden: number | string;
  posicion: number | string;
  numero: number | string;
  fecha_hora: string;
  posicionb: number | string;
  numerob: number | string;
}
// import {HttpClient, HttpHeaders} from "@angular/common/http";
// import { AppConfig } from 'src/app/app.config';
// import { map, Observable } from 'rxjs';
// import { ResponseModel } from 'src/app/interfaces/response-model';
// import { UtilsService } from '../utils.service';

export interface ExtraccionSorteoCompleto {
  id_sorteo: string;
  idjuego: number;
  nrosorteo: number;
  fecha: string; 
  hora: string;
  sorteado: string;
  id_producto: string;
  producto: string;
  idExtraccion: string;
  idJurisdiccion: string;
  esr_orden: number;
  esr_estado: string;
  jurisdiccion: string;
  extraccion: string;
  mex_modalidad: string;
  mex_cantidad_ingresos: number;
  mex_admite_repetidos: string;
  mex_requiere_ubicacion: string;
  mex_cantidad_cifras: number;
  mex_valor_minimo: number;
  mex_valor_maximo: number;
  mex_proveedor_extracto: string;
  mex_consumidor_extracto: string;
  modalidad: string;
}

export interface ExtraccionSorteoDetalleCompleto{
  consumidor_extracto: string;
  estSorDesc: string;
  estSorDescLarga: string;
  estSorEstado: string;
  estSorId: string;
  estSorOrden: number;
  estSorRequerido: string;
  jurDesc: string;
  jurEstCod: string;
  jurEstDesc: string;
  jurEstDescLarga: string;
  jurId: string;
  mex_admite_repetidos: string;
  mex_cantidad_cifras: number;
  mex_cantidad_ingresos: number;
  mex_modalidad: string;
  mex_requiere_ubicacion: string;
  mex_valor_maximo: number;
  mex_valor_minimo: number;
  modDesc: string;
  modExtDesc: string;
  modExtDescExtendida: string;
  modOrden: number;
  modo_ingreso: string;
  proveedor_extracto: string;
  sorId: string;
  idJurisdiccion: string;
}

export interface ExtraccionSorteoDetalle{
  idSorteo: string;
  idJuego: number;
  idJurisdiccion: string,
  cantidadIngresos: number;
  admiteRepetidos: number;
  cantidadCifras: number;
  valorMinimo: number;
  valorMaximo: number;
  idExtraccion: string;
  nrosorteo: number;
  fecha: string;
  horaInicio: string;
  modalidad: string;
}

export interface ExtraccionSorteo {
  idSorteo: string;
  idJuego: number;
  idJurisdiccion: string,
  cantidadIngresos: number;
  admiteRepetidos: number;
  cantidadCifras: number;
  valorMinimo: number;
  valorMaximo: number;
  idExtraccion: string;
  nrosorteo: number;
  fecha: string;
  horaInicio: string;
  modalidad: string;
}

export interface NumeroExtraccion {
  id: string;
  valor: string;
  valido: boolean;
  orden: number;
}

export interface NumeroExtraccionOperador {
  a_ingresar: number;
  bolas_a_ingresar: number;
  estado_ingreso: string;
  estado_numero: number;
  estado_posicion: number;
  id: string;
  ingresadas: number;
  mex_modalidad: string;
  name: string;
  numero: string;
  orden: number;
  posicion: number;
  posicion_duplicada: string;
  repeticiones: number;
}

export interface ExtractoBoldt{
  estado: string;
  num1: string;
  num2: string;
  ope1: string;
  ope2: string;
  orden: number;
  pos1: number;
  pos2: number;
  sor_loterias_id_c: string;
  sor_pgmsorteo_extracciones_id_c: string;
  sor_pgmsorteo_id_c: string;
}

export interface DatosSorteo{
  Cod_Estado_Sorteo: number;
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


@Injectable({
  providedIn: 'root',
})
export class ExtraccionService {
  urlDevCas: string = this.appConfig.getConfig('api_dev_cas');
  preUrl: string;
  preUrlRestCas: string;
  preUrlRestQ6: string;
  constructor(
    private http: HttpClient,
    private appConfig: AppConfig,
    private utilsService: UtilsService
  ) {
     this.preUrl = this.appConfig.getConfig('api_url_extractos');
     this.preUrlRestCas = this.appConfig.getConfig('restCas_api_url');
     this.preUrlRestQ6 = this.appConfig.getConfig('restQ6_api_url');
  }

  getExtraccionesActivas(idLot: number, idProducto: number, nroSorteo: number): Observable<ExtraccionActiva[]> {
    // let sorteo: Sorteo = JSON.parse(localStorage.getItem('SORTEO'));

    // return this.rest.callProcedimientoExt(jsbody, "VerCfgSorteo");

    const jsbody: string = JSON.stringify({
      Par_Producto: idProducto,
      Par_Sorteo: nroSorteo,
      Par_Modo: 'E',
      Par_Jurisdiccion: idLot,
    });
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const query = 'api/proc/VerCfgSorteo';
    const url = this.urlDevCas + query;

    return this.http
      .post<ResponseModel<ExtraccionActiva[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<ExtraccionActiva[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  obtenerResultadosParaComparar(
    idSorteo: string,
    idJur: string,
    idExtraccion: string,
    idUsuario: string
  ): Observable<ExtractoBoldt[]>{
    let jsbody: string = JSON.stringify({
      Par_Modo: "G",
      Par_Sorteo: idSorteo,
      Par_IdJurisdiccion: idJur,
      Par_Extraccion: idExtraccion,
      Par_usuario: idUsuario.toString(),
    });
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const query = 'api/proc/VerExtractoManual';
    const url = this.urlDevCas + query;

    return this.http
      .post<ResponseModel<ExtractoBoldt[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<ExtractoBoldt[]>) => {
          if (res.returnset[0].RCode === 0 &&  res.returnset[0].RSQLErrNo === 0 &&  res.returnset[0].RSQLErrtxt === "OK") {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }

  verExtractoFinal(
    idSorteo: string,
    idExtraccion: string
  ): Observable<Extracto[]> {
    let jsbody: string = JSON.stringify({
      Par_Modo: 'X',
      Par_Sorteo: idSorteo,
      Par_IdJurisdiccion: 3,
      Par_Extraccion: idExtraccion,
      Par_usuario: this.utilsService.getLS('USERID').toString(),
    });
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const query = 'api/proc/VerExtracto';
    const url = this.urlDevCas + query;

    return this.http
      .post<ResponseModel<Extracto[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<Extracto[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }
  verExtracto(
    parModo: string,
    idSorteo: string,
    idUsuario: string,
    parExtraccion?: string,
    parJuridiccion?: string
  ): Observable<any[]> {
    let jsbody: string = JSON.stringify({
      Par_Modo: parModo,
      Par_Sorteo: idSorteo,
      Par_IdJurisdiccion: parJuridiccion,
      Par_Extraccion: parExtraccion,
      Par_usuario: idUsuario,
    });
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    const query = 'api/proc/VerExtracto';
    const url = this.urlDevCas + query;

    return this.http
      .post<ResponseModel<any[]>>(url, jsbody, { headers })
      .pipe(
        map((res: ResponseModel<any[]>) => {
          if (res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK') {
            return res.dataset;
          } else {
            this.utilsService.openSnackBar(res.returnset[0].RTxt);
            return [];
          }
        })
      );
  }
  // preUrl: string;
  // constructor(
  //   private http: HttpClient,
  //   private _configService: AppConfig,
  //   private _utilsService: UtilsService
  // ) { 
  //   this.preUrl = this._configService.getConfig('api_url_extractos');
  // }

  obtenerExtraccionManualActiva(idUsuario: string, codJuego: number): Observable<ExtraccionSorteo[]>{

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let jsbody = JSON.stringify({
      Par_usuario: "1"
    })

    let query = "HayExtraccionManualActivaV2";
    let url = this.preUrl + 'api/proc/'  +query;

    return this.http.post<ResponseModel<ExtraccionSorteoCompleto[]>>(url, jsbody, {headers}).pipe(
      map(
        (res: ResponseModel<ExtraccionSorteoCompleto[]>) => {
          if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
            return res.dataset
            .filter( item => item.idjuego === codJuego)
            .map( item => ({
              idSorteo: item.id_sorteo,
              idJuego: item.idjuego,
              cantidadIngresos: item.mex_cantidad_ingresos,
              admiteRepetidos: Number(item.mex_admite_repetidos),
              cantidadCifras: item.mex_cantidad_cifras,
              valorMinimo: item.mex_valor_minimo,
              valorMaximo: item.mex_valor_maximo,
              idJurisdiccion: item.idJurisdiccion,
              idExtraccion: item.idExtraccion,
              nrosorteo: item.nrosorteo,
              fecha: item.fecha,
              horaInicio: item.hora,
              modalidad: item.modalidad
            }));

          }
          else{
            this.utilsService.openSnackBar("Error obteniendo las extraccion manual activa");
            return [];
          }

        }
      )
    );

  }

   verCfgSorteoModoExtraccion(idJuego: number, nroSorteo: number, modo: string, idJurisdiccion: string): Observable<ExtraccionSorteoDetalle[]>{

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let jsbody = JSON.stringify({
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Modo: modo,
      Par_Jurisdiccion: idJurisdiccion
    })

    let query = "VerCfgSorteo";
    let url = this.preUrl + 'api/proc/'  +query;
    // return this.http.post<ResponseModel<any>>(url, jsbody, {headers})
    return this.http.post<ResponseModel<ExtraccionSorteoDetalleCompleto[]>>(url, jsbody, {headers}).pipe(
      map(
        (res: ResponseModel<ExtraccionSorteoDetalleCompleto[]>) => {
          if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
            return res.dataset
            .map( item => ({
              idSorteo: item.sorId,
              idJuego: 0,
              cantidadIngresos: item.mex_cantidad_ingresos,
              admiteRepetidos: Number(item.mex_admite_repetidos),
              cantidadCifras: item.mex_cantidad_cifras,
              valorMinimo: item.mex_valor_minimo,
              valorMaximo: item.mex_valor_maximo,
              idJurisdiccion: item.idJurisdiccion,
              idExtraccion: item.estSorId,
              nrosorteo: 0,
              fecha: '',
              horaInicio: '',
              modalidad: item.modExtDesc+" " +item.modDesc 
            }));

          }
          else{
            this.utilsService.openSnackBar("Error obteniendo las extraccion manual activa");
            return [];
          }

        }
      )
    );

  }

  obtenerDatosExtraccion(modo: string, idSorteo: string, idJurisdiccion: string, idExtraccion: string, idUsuario: string): Observable<NumeroExtraccion[]>{
    
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    let jsbody = JSON.stringify({
      "Par_Modo": modo,
      "Par_Sorteo": idSorteo,
      "Par_IdJurisdiccion": idJurisdiccion,
      "Par_Extraccion": idExtraccion,
      "Par_usuario": idUsuario
    })

    let query = "ExtractoManualOperador";
    let url = this.preUrl + "api/proc/" + query;
    return this.http.post<ResponseModel<NumeroExtraccionOperador[]>>(url, jsbody, { headers}).pipe(
      map( (res: ResponseModel<NumeroExtraccionOperador[]>) => {
        if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
          return res.dataset.map(
            item => ({
                id: item.id,
                valor: item.numero,
                valido: item.id == ''? false : true,
                orden: item.orden
            })
          );
        }
        else{
          this.utilsService.openSnackBar("Error obteniendo valores de la extracción");
          return [];
        }
      }
      
    )
    );

  }

  guardarExtraccion(idSorteo: string, idJurisdiccion: string, idExtraccion: string, idOperador: string, idUsuario: string, extracciones: string): Observable<any>{
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let jsbody = JSON.stringify({
      "Par_Sorteo": idSorteo,
      "Par_IdJurisdiccion": idJurisdiccion,
      "Par_Extraccion": idExtraccion,
      "Par_IdExtOperador": idOperador,
      "Par_usuario": idUsuario,
      "Par_Datos": extracciones
    });
    let query = "ExtractoManualOperadorQ6BR";
    let url = this.preUrl + "api/proc/" + query;

    return this.http.post(url, jsbody, { headers});
  }

  ValidarExtraccionComparada(idSorteo: string, idJurisdiccion: number, idExtraccion: string, idUsuario: string): Observable<any[]>{
    
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let jsbody: string = JSON.stringify(
      {
        Par_Modo: "V",
        Par_Sorteo: idSorteo,
        Par_IdJurisdiccion: idJurisdiccion,
        Par_Extraccion: idExtraccion,
        Par_usuario: idUsuario
      }
    );
    let query = "VerExtractoManual";
    let url = this.preUrl + "api/proc/" + query;
    

    return this.http.post<ResponseModel<any>>(url,jsbody,{headers} ).pipe(
      map((res: ResponseModel<any>) => {
        if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
          return [];
        }
        else{
          this.utilsService.openSnackBar("Error validando la extraccion");
          return [];
        }
      }

      )
    );
  }

  VerCfgSorteoModoS(idJuego: number, nroSorteo: number):Observable<DatosSorteo[]>{
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    const jurisdiccion = Number(this.utilsService.getLS('IDJURISDICCION')) || 1;

    const jsbody = JSON.stringify({
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_Modo: 'S',
      Par_Jurisdiccion: jurisdiccion,
    });

    let query = "VerCfgSorteo"
    let url = this.preUrl + "api/proc/" + query;

    return this.http.post<ResponseModel<DatosSorteo[]>>(url, jsbody, {headers}).pipe(
      map((res: ResponseModel<DatosSorteo[]>) => {
        if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
          return res.dataset;
        }
        else{
          this.utilsService.openSnackBar("Error validando la extraccion");
          return [];
        }
      })
    )
  }

  getExtractoImpreso(idSorteo: string): Observable<ExtractoImpreso[]>{
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    
    let jsbody = JSON.stringify(
      {
        Par_Sorteo : idSorteo,
        Par_Jurisdiccion: '8'
      }
    )

    let query = "ExtractoImpreso"
    let url = this.preUrl + "api/proc/" + query;

    return this.http.post<ResponseModel<ExtractoImpreso[]>>(url,jsbody,{headers} ).pipe(
      map((res: ResponseModel<ExtractoImpreso[]>) => {
        if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
          return res.dataset;
        }
        else{
          this.utilsService.openSnackBar("Error validando la extraccion");
          return [];
        }
      }
      )
    );
  }

  obtenerPorSorteo(iduego: number, nrosorteo: number) {

    const params = new HttpParams()
    .set("juego", iduego.toString())
    .set("loteria", "0")
    .set("sorteo", nrosorteo.toString());

    let query = "/obtenerPorSorteo"
    let url = this.preUrlRestCas + "/extracto" + query

    return this.http.get<any>(url, { params });
  } 


 setExtractoCabecera(
  idJuego: number,
  sorNro: number,
  idSor: string,
  estado: string,
  fechaHora: string,
  fechaHoraPro: string,
  fechaHoraPres: string,
  localidad: string,
  autoridadCargo1: string,
  autoridadNombre1: string,
  autoridadCargo2: string,
  autoridadNombre2: string,
  autoridadCargo3: string,
  autoridadNombre3: string,
  autoridadCargo4: string,
  autoridadNombre4: string,
  pozoEstimadoProximoSorteo: string
): Observable<string> {

  const headers = new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded',
     'Skip-Auth': '',
  });

  let query = "/setExtractoCabecera"
  let url = this.preUrlRestCas + "/extracto" + query

  const jsbody = JSON.stringify({
    extractoCabPKJSON: {
      idJuego,
      sorNro
    },
    loteria: "0",
    idSor,
    estado: estado,
    confParcial: "0",
    fechaHora,
    fechaHoraPro,
    fechaHoraPres,
    localidad,
    autoridadCargo1,
    autoridadNombre1,
    autoridadCargo2,
    autoridadNombre2,
    autoridadCargo3,
    autoridadNombre3,
    autoridadCargo4,
    autoridadNombre4,
    pozoEstimadoProximoSorteo
  });

  const bodyString = `json=${encodeURIComponent(jsbody)}`; 

  return this.http.post<string>(url, bodyString, { headers: headers, responseType: 'text' as 'json' }).pipe(
    map((res) => {
      return res;
    })
  );
}

  setExtractoQ6(
    idJuego: number, 
    sorteo: number, 
    numeros: any[],
    fecha: string,
    horaInicio: string,
    horaFin: string,
    fechaProceso: string,
    fechaPres: string,
    nomJuego: string,
    nomLoteria: string
  ): Observable<string> {

  const headers = new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded',
     'Skip-Auth': '',
  });

  let query = "/setExtractoQ6"
  let url = this.preUrlRestQ6 + "/extractoQ6" + query

  const numerosObj: any = {};
    numeros.forEach((n, i) => {
    numerosObj[`numero${i+1}`] = String(n);
  });

  const jsbody = JSON.stringify({
    extrQ6PKJSON: {
      idJuego,
      sorteo,
      loteria: 0
    },
      ...numerosObj,
      fecha,
      progres: "",
      codDescr: "",
      horaInicio,
      horaFin,
      fechaProceso,
      fechaPres,
      nomJuego,
      nomLoteria
    });

    const bodyString = `json=${encodeURIComponent(jsbody)}`;

  return this.http.post<string>(url, bodyString, { headers: headers, responseType: 'text' as 'json' }).pipe(
    map((res) => {
      return res;
    })
  );
}

setPremioSorteo(
  idPremio: string,
  sorteo: number,
  idJuego: number,
  idModalidad: number,
  cantAciertos: number,
  cantGanadores: number,
  importePremio: number,
  vacante: number,
  secuencia: number,
  importePozo: number 
): Observable<string>{

  const headers = new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded',
  });

  let query = "/setPremioSorteo"
  let url = this.preUrlRestCas + "/extracto" + query

  let jsbody = JSON.stringify({
    premioSorteoPKJSON: {
      idPremio,
      sorteo
    },
    idJuego,
    idModalidad,
    cantAciertos,
    cantGanadores,
    importePremio,
    vacante,
    secuencia,
    importePozo
  });

  const bodyString = `json=${encodeURIComponent(jsbody)}`;
  
  return this.http.post<string>(url, bodyString, { headers: headers, responseType: 'text' as 'json' }).pipe(
    map((res) => {
      return res;
    }
  ));

}

setValorApuesta(
  idJuego: number,
  sorteo: number,
  modalidad: number,
  modValApu: string
): Observable<string>{
  const headers = new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded',
  });

  let query = "/setValorApuesta"
  let url = this.preUrlRestCas + "/extracto" + query

  let jsbody = JSON.stringify({
    valorApuestaPKJSON: {
      idJuego,
      sorteo,
      modalidad
    },
    modValApu
  });

  const bodyString = `json=${encodeURIComponent(jsbody)}`;

  return this.http.post<string>(url, bodyString, { headers: headers, responseType: 'text' as 'json' }).pipe(
    map((res) => {
      return res;
    })
  );
}

setNuevoEstadoSorteo(jsbody: string): Observable<any>{
  const headers = new HttpHeaders({
    'Content-Type': 'application/json',
  });

  let query = 'api/proc/ActEstadoSorteo';
  let url = this.urlDevCas + query;

  return this.http.post<ResponseModel<[]>>(url, jsbody, { headers }).pipe(
    map((res) => {
      return res;
    })
  )
}


}

