import { Injectable } from '@angular/core';
import {AppConfig} from "../app.config";
import {HttpClient, HttpHeaders, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import { UtilsService } from './utils.service';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  redirectUrl: string;
  //   preUrl: string = this.appConfig.getConfig('api_url');
  // urlDevCas: string = this.appConfig.getConfig('api_dev_cas');
  // redirectUrl: string = '';
  //  preUrlAutoridades:string=this.appConfig.getConfig('autoridades_api_url');

  constructor(private http: HttpClient,
              private appConfig: AppConfig,
    ) {}

  login(usuario: string, password: string): Observable<any>{
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    let jsbody = JSON.stringify({
      "usuario": usuario,
      "pass": password
    })

    let query = 'login/';
    let url = this.urlDevCas + query;

    return this.http.post( url, jsbody,  { headers } );
  }

  get preUrl(): string {
    return this.appConfig.getConfig('api_url') || '';
  }

  get urlDevCas(): string {
    return this.appConfig.getConfig('api_dev_cas') || '';
  }

  get preUrlAutoridades(): string {
    return this.appConfig.getConfig('autoridades_api_url') || '';
  }

  auth(): Observable<any>{
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': String(sessionStorage.getItem('TOKEN_EXTRACTOS'))
    });

    let query = "/api/auth";
    let url = this.preUrl + query;

    return this.http.post( url, null, { headers } );
  }



}
