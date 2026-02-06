import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {config, map, Observable} from "rxjs";
import { AppConfig } from 'src/app/app.config';
import { ResponseModel } from 'src/app/interfaces/response-model';
import { UtilsService } from '../utils.service';

export interface Menu {
  delegacion: number;
  funcionID: string;
  menuNombre: string;
  menuDescripcion: string;
  menuURL: string | null;
  menuImagen: string | null;
  aplicacion: string;
  grupoNombre: string;
  grupoDescripcion: string;
  grupoImagen: string | null;
  idMenu: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {

  preUrl: string;
  constructor(
    private _configService: AppConfig,
    private http: HttpClient,
    private _utilsService: UtilsService
  ) { 
    this.preUrl = this._configService.getConfig('api_url_extractos');
  }


  obtenerMenu(usuario: string): Observable<Menu[]>{
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    let jsbody = JSON.stringify({
      nombre_usuario: usuario,
      aplicaciones: "Sala_de_Sorteo"
    })

    let query = "obtenerMenu";
    let url = this.preUrl + 'api/proc/' + query;

    return this.http.post<ResponseModel<Menu[]>>( url, jsbody , { headers }).pipe(
      map(
        (res: ResponseModel<Menu[]>) => {
          if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == "OK"){
            return res.dataset;
          }
          else{
            this._utilsService.openSnackBar("Error obteniendo los datos del menu")
            return [];
          }
          
        }
      )
    );
  }

  obtenerUsuario(usuario: string){
    const jsbody = JSON.stringify({
      Par_usuario: usuario,
    });
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    let query = "usuarios";
    let url = this.preUrl + 'api/proc/' + query;

    return this.http.post(url, jsbody, { headers });
  }

}
