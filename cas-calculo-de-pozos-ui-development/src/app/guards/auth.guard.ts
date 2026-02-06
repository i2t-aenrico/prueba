import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree} from '@angular/router';
import {lastValueFrom, Observable, TimeoutError} from 'rxjs';
import {DataRest} from "../interfaces/data-rest";
import {MatSnackBar} from "@angular/material/snack-bar";
import {LoginService} from "../services/login.service";
import {HttpErrorResponse} from "@angular/common/http";
import {UtilsService} from "../services/utils.service";

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(private _login: LoginService,
              private _router: Router,
              private _snackBar: MatSnackBar,
              private _utilsService: UtilsService) {
  }

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {

    let url: string = state.url;
    return this.checkToken();
  }

  // REVISAR METODOS DE CHECK
  checkToken(): boolean{

    if(this._utilsService.getLS('TOKEN_EXTRACTOS')) return true;
    return false;
  }

  async checkLogin(url: string): Promise<boolean> {
    if(this._utilsService.getLS('TOKEN_EXTRACTOS')) {
      try {
        const resp: DataRest = await lastValueFrom(this._login.auth());

        if (resp.returnset[0].RCode != 200) {
          this.openSnackBar(resp.returnset[0].RTxt);

          this._login.redirectUrl = url;
          // Navigate to the login page with extras
          this._router.navigate(['/login']);
          return false;
        }

        return true;

      } catch (e) {
        if (e instanceof HttpErrorResponse) {
          if (e.status == 401) {
            this._utilsService.openSnackBar('Token inválido.');
          } else {
            this._utilsService.openSnackBar('Error HTTP.');
          }

        } else if (e instanceof TimeoutError) {
          this._utilsService.openSnackBar('Timeout HTTP.');

        } else {
          this._utilsService.openSnackBar('Ocurrió un error inesperado.');
        }

        console.error('Error: ', e);

        // Navigate to the login page with extras
        this._router.navigate(['/login']);
        return false;
      }
    } else {
      // Store the attempted URL for redirecting
      this._login.redirectUrl = url;

      // Navigate to the login page with extras
      this._router.navigate(['/login']);
      return false;
    }
  }

  openSnackBar(message: string) {
    this._snackBar.open(message, 'Cerrar', {
      duration: 5000,
    });
  }

}
