import { Injectable } from '@angular/core';
import {MatSnackBar} from "@angular/material/snack-bar";
import {LoginService} from "./login.service";
import {Router} from "@angular/router";
import {Moment} from "moment";

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor(private _snackBar: MatSnackBar,
              private _loginService: LoginService,
              private _router: Router) { }

  openSnackBar(message: string) {
    this._snackBar.open(message, 'Cerrar', {
      duration: 5000,
    });
  }

  goToLogin(redirectUrl: string){
    this._loginService.redirectUrl = redirectUrl;
    this._router.navigate(['/login']);
  }

  // Convierte un string formato 'YYYY-MM-DD' en un objeto Date
  stringToDate(fecha: string | null): Date | null {
    if (!fecha) {
      return null;
    }

    let partes = fecha.split('-');
    let date = new Date();

    date.setDate(parseInt(partes[2]));
    date.setMonth(parseInt(partes[1]) - 1);
    date.setFullYear(parseInt(partes[0]));

    return date;
  }

  // Convierte un string formato 'DD-MM-YYYY' en un objeto Date
  stringToDate2(fecha: string): Date | null {
    if (!fecha) {
      return null;
    }
    let partes = fecha.split('-');

    let dia = parseInt(partes[0], 10);
    let mes = parseInt(partes[1], 10) - 1; // Los meses en JavaScript son 0-based
    let anio = parseInt(partes[2], 10);

    // Crea un nuevo objeto Date con la fecha proporcionada
    let date = new Date(anio, mes, dia);

    return date;
  }

  // Convierte un objeto Date en un string formato 'DD-MM-YYYY'
  dateToString(fecha: Date): string| null {
    if (!fecha) {
      return null;
    }

    let año = fecha.getFullYear();
    let mes;
    let dia;

    if (fecha.getDate() < 10) {
      dia = '0' + fecha.getDate();
    } else {
      dia = fecha.getDate();
    }

    if ((fecha.getMonth() + 1) < 10) {
      mes = '0' + (fecha.getMonth() + 1);
    } else {
      mes = (fecha.getMonth() + 1);
    }

    return (dia + '-' + mes + '-' + año);
  }

  // Convierte un objeto Date en un string formato 'YYYY-MM-DD'
  dateToStringBD(fecha: Date | null): string | null {
    if (!fecha) {
      return null;
    }

    let año = fecha.getFullYear();
    let mes;
    let dia;

    if (fecha.getDate() < 10) {
      dia = '0' + fecha.getDate();
    } else {
      dia = fecha.getDate();
    }

    if ((fecha.getMonth() + 1) < 10) {
      mes = '0' + (fecha.getMonth() + 1);
    } else {
      mes = (fecha.getMonth() + 1);
    }

    return (año + '-' + mes + '-' + dia);
  }

  // formato esperado: "dd/MM/yyyy hh:mm" - devuelve: "yyyy-MM-dd hh:mm:00"
  convertirFechaParaBD(fecha: string): string {
    const [fechaParte, horaParte] = fecha.split(' ');
    const [dia, mes, anio] = fechaParte.split('/');

    return `${anio}-${mes}-${dia} ${horaParte}:00`;
  }

  // Convierte un objeto Moment en un string formato 'YYYY-MM-DD'
  momentToString(fecha: Moment): string | null {
    if (!fecha) {
      return null;
    }

    return this.dateToStringBD(fecha.toDate())
  }

  // Guarda los filtros en la local storage
  saveFilters(filtros: any, origen: string){
    for (let key in filtros) {
      if (key != 'IdUsuario') {
        localStorage.setItem((origen + '_' + key), filtros[key] ? filtros[key] : 'null')
      }
    }
  }

  // Recupera los filtros en la local storage si existen
  getFilters(filtros: any, origen: string): any {
    for (let key in filtros) {
      let filtro =  localStorage.getItem((origen + '_' + key))
      filtros[key] = filtro
    }

    return filtros
  }

  convertToFile(data: Array<number>, type: string): File{
    const byteArray = new Uint8Array(data);
    let mimeType = this.getMimeType(byteArray);
    const blob = new Blob([byteArray], { type: mimeType});

    return new File([blob], `${type}.${mimeType.split('/')[1]}`, { type: blob.type });
  }

  getMimeType(byteArray: Uint8Array): string {
    let mimeType = '';

    if (byteArray[0] === 0xFF && byteArray[1] === 0xD8) {
      mimeType = 'image/jpeg';
    } else if (byteArray[0] === 0x89 && byteArray[1] === 0x50 && byteArray[2] === 0x4E && byteArray[3] === 0x47) {
      mimeType = 'image/png';
    } else if (byteArray[0] === 0x25 && byteArray[1] === 0x50 && byteArray[2] === 0x44 && byteArray[3] === 0x46) {
      mimeType = 'application/pdf';
    } else if (byteArray[0] === 0x74 && byteArray[1] === 0x65 && byteArray[2] === 0x78 && byteArray[3] === 0x74) {
      mimeType = 'text/plain';
    } else if (byteArray[0] === 0x00 && byteArray[1] === 0x00 && byteArray[2] === 0x00 && byteArray[3] === 0x18) {
      mimeType = 'video/mp4';
    } else {
      mimeType = 'unknown';
    }

    return mimeType
  }

  // convierte un buffer en binario base 64 para vizualizar el archivo
  bufferToBase64(buffer: number[]): string {
    // const binary = String.fromCharCode(...buffer);
    // return window.btoa(binary);

    const chunkSize = 65536; // Tamaño máximo permitido para btoa
    let base64 = '';

    for (let i = 0; i < buffer.length; i += chunkSize) {
      const chunk = buffer.slice(i, i + chunkSize);
      const binary = String.fromCharCode(...chunk);
      base64 += window.btoa(binary);
    }

    return base64;
  }


  //Obtiene datos del sessionStorage
  getLS(nombreVariable: string): string{
    let resultado = sessionStorage.getItem(nombreVariable) ? sessionStorage.getItem(nombreVariable) : sessionStorage.getItem(nombreVariable);
    if (!resultado) {
      resultado = '';
    }
    return resultado;
  }

  formatearMonto(monto: number): string {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(monto);
  }

  setSorteoCabecera(datosSorteo: any){
      // const fechaHora = datosSorteo.fecha_sorteo.split(' ');
      return {
        nroSorteo: datosSorteo.nro_sorteo,
        juegoNombre: datosSorteo.nombre_producto,
        // fecha: fechaHora[0], // 31/08/2025
        // horaInicio: fechaHora[1], // 21:00
        // horaInicioTxt: fechaHora[1]
      };
    }


  //Capitaliza la primer letra de una palabra//
  capitalizarPrimeraLetra(texto: string): string {
    if (!texto) {
        return '';
    }
    return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
  }

  obtenerDispositivoDeAcceso() {
    const ua = navigator.userAgent;
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      return 'Tablet';
    }
    if (
      /Mobile|iP(hone|od|ad)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(
        ua
      )
    ) {
      return 'Mobil';
    }
    return 'Ordenador de escritorio';
  }

}
