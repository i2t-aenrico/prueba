import { Injectable } from '@angular/core';
import { DatosSorteo, ExtraccionService } from '../extraccion/extraccion.service';
import { SorteoStateService } from '../sorteo/sorteo-state.service';
import { ExtractoImpreso, ExtractoValorApuesta } from 'src/app/interfaces/publicacion-extracto';
import { catchError, concatMap, forkJoin, map, Observable, of, switchMap, throwError } from 'rxjs';
import { UtilsService } from '../utils.service';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { CodigoJuego } from 'src/app/components/shared/constantes/extraccion-constantes';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AppConfig } from 'src/app/app.config';
import { ResponseModel } from 'src/app/interfaces/response-model';

interface Premio {
  idPremio: string;
  sorteo: number;
  idJuego: number;
  idModalidad: number;
  cantAciertos: number;
  cantGanadores: number;
  importePremio: number;
  vacante: number;
  secuencia: number;
  importePozo: number;
} 

@Injectable({
  providedIn: 'root'
})
export class PublicacionExtractoService {

  numeros: string[] = []
  estadoSorteo: number
  sorteoActual: SorteoNavbar
  urlDevCas: string = this.appConfig.getConfig('api_dev_cas');


  constructor(
    private _extraccionService: ExtraccionService,
    private _sorteoStateService: SorteoStateService,
    private _utilsService: UtilsService,
    private appConfig: AppConfig,
    private http: HttpClient,
    
    
  ) {}

  actualizarEstadoSorteo(nuevoEstado: number,idJuego: number, nroSorteo: number){
    const jsbody = {
        Par_Producto: idJuego,
        Par_Sorteo: nroSorteo,
        Par_NuevoEstado: nuevoEstado,
        Par_Md5Manual: ""
      }

    const headers = new HttpHeaders({ 'Content-Type': 'application/json'});
    let query = 'api/proc/ActEstadoSorteo';
    let url = this.urlDevCas + query;

    return this.http.post<ResponseModel<[]>>(url, jsbody, { headers }).pipe(
        map((res) => {
          if(res.returnset.length > 0 ){
            if(res.returnset[0].RCode === 0){
              this._utilsService.openSnackBar("Ocurrió un error al actualizar el estado del sorteo");
              return res.returnset
            }
            else {
              return res.returnset;
            }
              
          }
          else{
            this._utilsService.openSnackBar("Ocurrió un error");
            return res.returnset;
          }
        })
      )
  
  }

  publicarExtracto() {
    this.setearSorteo();
    const fecha = this.sorteoActual?.fecha ? this.sorteoActual.fecha.replace(/-/g, "") : "";

    if(this.sorteoActual){
      this._extraccionService.getExtractoImpreso(this.sorteoActual.id).pipe(
      concatMap((data: ExtractoImpreso[]) => {

        const fecha_hora = this._utilsService.convertirFechaParaBD(data[0].fecha_hora)
        const fecha_hora_pro = this._utilsService.convertirFechaParaBD(data[0].fecha_hora_pro)
        const fecha_hora_pres = this._utilsService.convertirFechaParaBD(data[0].fecha_hora_pres)

        if (data.length === 0) {
          this._utilsService.openSnackBar("No se encontro extracto impreso");
          return of([]);
        }

        this.armarNumeros(this.numeros, data[0], this.sorteoActual.idjuego);

        return this._extraccionService.setExtractoCabecera(
          data[0].id_juego,
          data[0].sor_nro,
          data[0].ID_sor,
          '6',
          fecha_hora,
          fecha_hora_pro,
          fecha_hora_pres,
          data[0].localidad,
          data[0].autoridad_cargo1,
          data[0].autoridad_nombre1,
          data[0].autoridad_cargo2,
          data[0].autoridad_nombre2,
          data[0].autoridad_cargo3,
          data[0].autoridad_nombre3,
          data[0].autoridad_cargo4,
          data[0].autoridad_nombre4,
          String(data[0].pozo_est_pro)
        ).pipe(
          concatMap(() => forkJoin(this.setearPremios(data, this.sorteoActual.idjuego))),
          concatMap(() => this.setearApuestas(data[0], this.sorteoActual.idjuego)),
          concatMap(() =>
            this._extraccionService.setExtractoQ6(
              data[0].id_juego,
              data[0].sor_nro,
              this.numeros,
              fecha,
              data[0].fecha_hora_ini || '',
              data[0].fecha_hora_fin || '',
              (data[0].fecha_hora_pro ?? '').substring(0, 8),
              (data[0].fecha_hora_pres ?? '').substring(0, 8),
              data[0].desc_juego,
              "LOTERIA DE SANTA FE"
            )));
      }),
    ).subscribe({
      next: () => {
        this._utilsService.openSnackBar("Extracto publicado correctamente");
      },
      error: () => {
        // this._utilsService.openSnackBar("No se publico el extracto en la web");
      }
    });
    }else{
      this._utilsService.openSnackBar("No hay sorteo para publicar.")
    }

  }

  private setearSorteo(){
    this.sorteoActual = this._sorteoStateService.getSorteoActual()!;
  }

  private setearApuestas(data: ExtractoImpreso, idJuego: number): Observable<any> {
    if (!this.sorteoActual) {
        return of([]);
    }

    return this._extraccionService.obtenerPorSorteo(this.sorteoActual.idjuego, this.sorteoActual.nrosorteo).pipe(
      catchError(error => {
        return throwError(() => new Error('Error al obtener apuestas.'));
      }),

      switchMap(res => {
        const llamadas: Observable<string>[] = [];
        if (idJuego === CodigoJuego.quini6) {
          llamadas.push(
            this._extraccionService.setValorApuesta(data.id_juego, data.sor_nro, 1, res.extractoValorApuesta.modalidad1),
            this._extraccionService.setValorApuesta(data.id_juego, data.sor_nro, 2, res.extractoValorApuesta.modalidad1),
            this._extraccionService.setValorApuesta(data.id_juego, data.sor_nro, 3, res.extractoValorApuesta.modalidad3),
            this._extraccionService.setValorApuesta(data.id_juego, data.sor_nro, 7, res.extractoValorApuesta.modalidad7),
          );
        } else if (idJuego === CodigoJuego.brinco) {
          llamadas.push(
            this._extraccionService.setValorApuesta(data.id_juego, data.sor_nro, 1, res.extractoValorApuesta.modalidad1),
            this._extraccionService.setValorApuesta(data.id_juego, data.sor_nro, 5, res.extractoValorApuesta.modalidad1),
          );
        }
        if (!llamadas.length) {
            return of([]);
        }
        return forkJoin(llamadas);
      })
    );
}

  private armarNumeros(numeros: string[] | number[], data: ExtractoImpreso, idJuego: number) {
    if (idJuego == CodigoJuego.quini6) {
      numeros[0] = data.nro_qn6_bri_1,
        numeros[1] = data.nro_qn6_bri_2,
        numeros[2] = data.nro_qn6_bri_3,
        numeros[3] = data.nro_qn6_bri_4,
        numeros[4] = data.nro_qn6_bri_5,
        numeros[5] = data.nro_qn6_bri_6,
        numeros[6] = data.nro_qn6_bri_7,
        numeros[7] = data.nro_qn6_bri_8,
        numeros[8] = data.nro_qn6_bri_9,
        numeros[9] = data.nro_qn6_bri_10,
        numeros[10] = data.nro_qn6_bri_11,
        numeros[11] = data.nro_qn6_bri_12,
        numeros[12] = data.nro_qn6_bri_13,
        numeros[13] = data.nro_qn6_bri_14,
        numeros[14] = data.nro_qn6_bri_15,
        numeros[15] = data.nro_qn6_bri_16,
        numeros[16] = data.nro_qn6_bri_17,
        numeros[17] = data.nro_qn6_bri_18,
        numeros[18] = data.nro_qn6_bri_25,
        numeros[19] = data.nro_qn6_bri_26,
        numeros[20] = data.nro_qn6_bri_27,
        numeros[21] = data.nro_qn6_bri_28,
        numeros[22] = data.nro_qn6_bri_29,
        numeros[23] = data.nro_qn6_bri_30,
        numeros[24] = "",
        numeros[25] = "",
        numeros[26] = "",
        numeros[27] = "",
        numeros[28] = "",
        numeros[29] = ""
    } else if (idJuego == CodigoJuego.brinco) {
      numeros[0] = data.nro_qn6_bri_1,
        numeros[1] = data.nro_qn6_bri_2,
        numeros[2] = data.nro_qn6_bri_3,
        numeros[3] = data.nro_qn6_bri_4,
        numeros[4] = data.nro_qn6_bri_5,
        numeros[5] = data.nro_qn6_bri_6,
        numeros[6] = "",
        numeros[7] = "",
        numeros[8] = "",
        numeros[9] = "",
        numeros[10] = "",
        numeros[11] = "",
        numeros[12] = "",
        numeros[13] = "",
        numeros[14] = "",
        numeros[15] = "",
        numeros[16] = "",
        numeros[17] = "",
        numeros[18] = "",
        numeros[19] = "",
        numeros[20] = "",
        numeros[21] = "",
        numeros[22] = "",
        numeros[23] = "",
        numeros[24] = data.nro_qn6_bri_25,
        numeros[25] = data.nro_qn6_bri_26,
        numeros[26] = data.nro_qn6_bri_27,
        numeros[27] = data.nro_qn6_bri_28,
        numeros[28] = data.nro_qn6_bri_29,
        numeros[29] = data.nro_qn6_bri_30
    }
  }

  private setearPremios(data: ExtractoImpreso[], idJuego: number): Observable<string[]> {
    if (idJuego !== CodigoJuego.quini6) {
      return of([]);
    }

    const premios = this.mapearPremiosQuini(data);

    if (!premios.length) {
      return of([]);
    }

    const llamadas = premios.map(p =>
      this._extraccionService.setPremioSorteo(
        p.idPremio,
        p.sorteo,
        p.idJuego,
        p.idModalidad,
        p.cantAciertos,
        p.cantGanadores,
        p.importePremio,
        p.vacante,
        p.secuencia,
        p.importePozo
      )
    );

   return forkJoin(llamadas);
  }

  private mapearPremiosQuini(data: ExtractoImpreso[]): Premio[] {
    const premios: Premio[] = [];

    data.forEach(modalidad => {
      const base = {
        sorteo: modalidad.sor_nro,
        idJuego: modalidad.id_juego,
        idModalidad: modalidad.id_modalidad,
      };

      const posibles = [
        {
          idPremio: modalidad.idPre1,
          cantAciertos: modalidad.cantAciertos1,
          cantGanadores: modalidad.cantGanPre1,
          importePremio: modalidad.cadaUnoPre1,
          vacante: modalidad.vacante1,
          importePozo: modalidad.pozPre1,
          secuencia: 1
        },
        {
          idPremio: modalidad.idPre2,
          cantAciertos: modalidad.cantAciertos2,
          cantGanadores: modalidad.cantGanPre2,
          importePremio: modalidad.cadaUnoPre2,
          vacante: modalidad.vacante2,
          importePozo: modalidad.pozPre2,
          secuencia: 2
        },
        {
          idPremio: modalidad.idPre3,
          cantAciertos: modalidad.cantAciertos3,
          cantGanadores: modalidad.cantGanPre3,
          importePremio: modalidad.cadaUnoPre3,
          vacante: modalidad.vacante3,
          importePozo: modalidad.pozPre3,
          secuencia: 3
        },
        {
          idPremio: modalidad.idPre4,
          cantAciertos: modalidad.cantAciertos4,
          cantGanadores: modalidad.cantGanPre4,
          importePremio: modalidad.cadaUnoPre4,
          vacante: modalidad.vacante4,
          importePozo: modalidad.pozPre4,
          secuencia: 4
        },
        {
          idPremio: modalidad.idPre5,
          cantAciertos: modalidad.cantAciertos5,
          cantGanadores: modalidad.cantGanPre5,
          importePremio: modalidad.cadaUnoPre5,
          vacante: modalidad.vacante5,
          importePozo: modalidad.pozPre5,
          secuencia: 5
        }
      ];

      posibles.forEach(p => {
        if (p.idPremio && p.idPremio !== '') {
          premios.push({ ...base, ...p });
        }
      });
    });

    return premios;
  }   


  despublicarExtracto(idJuego: number, nroSorteo: number){    
    const jsbody = {
      Par_Producto: idJuego,
      Par_Sorteo: nroSorteo,
      Par_NuevoEstado: 6,
      Par_Md5Manual: ""
    }

    return this._extraccionService.setNuevoEstadoSorteo(JSON.stringify(jsbody));

    // this._extraccionService.setNuevoEstadoSorteo(JSON.stringify(jsbody)).subscribe({
    //   next: () => {
    //     this._utilsService.openSnackBar("Cambio de estado realizado");
    //   },
    //   error: () => {
    //     this._utilsService.openSnackBar("No se pudo cambiar el estado");
    //   }
    // });

    // this._extraccionService.getExtractoImpreso(this.sorteoActual.id).pipe(
    //   concatMap((data: ExtractoImpreso[]) => {

    //     if(data.length == 0){
    //       this._utilsService.openSnackBar("No se pudo despublicar el extracto");
    //       return of([]);
    //     }

    //     const fecha_hora = this._utilsService.convertirFechaParaBD(data[0].fecha_hora)
    //     const fecha_hora_pro = this._utilsService.convertirFechaParaBD(data[0].fecha_hora_pro)
    //     const fecha_hora_pres = this._utilsService.convertirFechaParaBD(data[0].fecha_hora_pres)

    //     return this._extraccionService.setNuevoEstadoSorteo(JSON.stringify(jsbody)).pipe(
    //       concatMap(() =>
    //         this._extraccionService.setExtractoCabecera(
    //         data[0].id_juego,
    //         data[0].sor_nro,
    //         data[0].ID_sor,
    //         '1',
    //         fecha_hora,
    //         fecha_hora_pro,
    //         fecha_hora_pres,
    //         data[0].localidad,
    //         data[0].autoridad_cargo1,
    //         data[0].autoridad_nombre1,
    //         data[0].autoridad_cargo2,
    //         data[0].autoridad_nombre2,
    //         data[0].autoridad_cargo3,
    //         data[0].autoridad_nombre3,
    //         data[0].autoridad_cargo4,
    //         data[0].autoridad_nombre4,
    //         String(data[0].pozo_est_pro)
    //       )));
    //   }),
    // ).subscribe({
    //   next: () => {
    //     this._utilsService.openSnackBar("Extracto despublicado.");
    //   },
    //   error: () => {
    //     this._utilsService.openSnackBar("No se despublicó el extracto.");
    //   }
    // });
  }

}
