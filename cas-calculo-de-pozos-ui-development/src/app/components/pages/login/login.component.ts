import {Component} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {LoginService} from "../../../services/login.service";
import {Router} from "@angular/router";
import {DataRest} from "../../../interfaces/data-rest";
import {MatSnackBar} from "@angular/material/snack-bar";
import {HttpErrorResponse} from "@angular/common/http";
import {TimeoutError} from "rxjs";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  formulario: FormGroup;
  hide = true;
  loading = false;

  constructor(private _loginService: LoginService,
              private _router: Router,
              private _snackBar: MatSnackBar) {

    this.formulario = new FormGroup({
      usuario: new FormControl('', Validators.required),
      password: new FormControl('', Validators.required)
    });

    sessionStorage.clear();
    localStorage.clear();
  }

  ngOnInit() {
    sessionStorage.clear();
    localStorage.clear();
  }

  acceder() {
    this.loading = true;
    if (this.formulario.invalid) {
      return;
    }
    if (this.formulario.controls['usuario'].value && !this.formulario.controls['usuario'].value.trim()) {
      return;
    }
    if (this.formulario.controls['password'].value && !this.formulario.controls['usuario'].value.trim()) {
      return;
    }

    sessionStorage.clear();
    this.loading = true;

    this._loginService.login(this.formulario.controls['usuario'].value,  this.formulario.controls['password'].value).subscribe({

      next: (resp: DataRest) => {
        this.loading = false;

        if (resp.returnset[0].RCode != 1) {
          this.openSnackBar(resp.returnset[0].RTxt);
        } else {
          if (resp.dataset.length > 0) {




            sessionStorage.setItem('TOKEN_EXTRACTOS', resp.dataset[0].jwt);
            sessionStorage.setItem('USERNAME', resp.dataset[0].usuarioNombre);
            sessionStorage.setItem('USERID', resp.dataset[0].userid);
            sessionStorage.setItem('USERNICK',this.formulario.controls['usuario'].value);
            this.loading = false;
            this.openSnackBar('Bienvenido.');

            if (this._loginService.redirectUrl) {
              this._router.navigate([this._loginService.redirectUrl]);
            } else {
              this._router.navigate(['/menu']);
            }

          } else {
            this.openSnackBar('No se pudo iniciar sesión.');
          }
        }
      },
      error: (e) => {
        this.loading = false;
        if (e instanceof HttpErrorResponse) {
          this.openSnackBar('Error HTTP');

        } else if (e instanceof TimeoutError) {
          this.openSnackBar('Timeout HTTP');

        } else {
          this.openSnackBar('Ocurrió un error inesperado');
        }

        this.loading = false;
      }
    });
  }

  openSnackBar(message: string) {
    this._snackBar.open(message, 'Cerrar', {
      duration: 5000,
    });
  }
}
