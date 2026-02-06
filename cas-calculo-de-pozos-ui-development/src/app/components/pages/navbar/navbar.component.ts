import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Subject, Subscription } from 'rxjs';
import { Sorteo } from 'src/app/interfaces/sorteo';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { MenuService } from 'src/app/services/menu/menu.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';
import { WebSocketService } from 'src/app/services/ws/websocket.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  logo = 'assets/images/logoLoteria.png';
  usuario:string | null = '';
  cargo: string;
  producto: string;
  juego: number;
  fechaJuego: string;
  haySorteo = false;
  sorteos: SorteoNavbar[] = [];
  private suscripcionActualizacion!: Subscription;
  

  

  constructor(public router: Router,
    private _utilService: UtilsService,
    private _menuService: MenuService,
    private sorteoService: SorteoService,
    private _sorteoState: SorteoStateService,
    private _webSocketService: WebSocketService,
  ){}

  ngOnInit() {
    this.usuario = sessionStorage.getItem('USERNAME');
    if (this.usuario) {
      this.cargarDatosUsuarioYSorteo();
    }
    this.suscripcionActualizacion =
      this._sorteoState.actualizarNavbar$.subscribe({
        next: () => {
          this.cargarDatosUsuarioYSorteo();
        }
      });

  //   this._sorteoState.cargarSeguimientoDesdeStorage?.();

  //   this._sorteoState.sorteoSeguimiento$.subscribe(sorteo => {
  //   if (sorteo && this.esPantallaSeguimiento()) {
  //     this.producto = sorteo.juegoNombre;
  //     this.juego = Number(sorteo.nroSorteo);
  //     this.fechaJuego = sorteo.fecha ?? '';
  //     this.haySorteo = true;
  //   }
  // });

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        

        // if (!this.esPantallaSeguimiento()) {
        //   sessionStorage.removeItem('sorteo_seguimiento');


        //  this.sorteoService.getSorteosDiaExistentes(this._utilService.dateToString(new Date())!,'N','EXISTENTES').subscribe((data) => {
        //   if (data && data.length > 0) {
        //     this.sorteos = data;
        //     this.seleccionarSorteo(data[0]);
        //   } else {
        //     this.producto = '';
        //     this.juego = 0;
        //     this.haySorteo = true;
        //     this._sorteoState.setSorteoActual(s);
        //   }
        // });
        if (this.router.url.includes('/login')) {
          sessionStorage.clear();
          this.usuario = '';
        } else {
          const nuevoUsuario = sessionStorage.getItem('USERNAME');
          if (nuevoUsuario !== this.usuario) {
            this.usuario = nuevoUsuario;
            if (this.usuario) {
              this.cargarDatosUsuarioYSorteo();
            }
          }
        }
      });
  }

  backToMenu(){
    this.router.navigate(['/menu']);
  }

  cerrarSesion(): void {
    this.router.navigate(['/login']).then((ok) => {
      if (ok) {
        localStorage.clear();
        sessionStorage.clear();
        this._webSocketService.logoutCleanup();
        this.usuario = null;
      }
    });
  }

  cargarDatosUsuarioYSorteo() {
    this.obtenerUsuario();
    this.sorteoService.getSorteosDiaExistentes(this._utilService.dateToString(new Date())!,'N','EXISTENTES').subscribe((data) => {
      if (data && data.length > 0) {
        this.sorteos = data.filter( sorteo => Number(sorteo.sorteado) !== 9);
        this.seleccionarSorteo(this.sorteos[0]);      } else {
        this.producto = '';
        this.juego = 0;
        this.fechaJuego = '';
        this.haySorteo = false;
      }
    });
  }

  obtenerUsuario(){
    const usuario = this._utilService.getLS('USERID');
    this._menuService.obtenerUsuario(usuario).subscribe((data: any) => {
      this.cargo = data.dataset[0].cargo_desc;
    });
  }

  seleccionarSorteo(s: SorteoNavbar) {
    this.producto = s.juegoDesc;
    this.juego = s.nrosorteo;
    this.fechaJuego = s.fecha_completa_display;
    this.haySorteo = true;
    this._sorteoState.setSorteoActual(s);
  }

//   esPantallaSeguimiento(): boolean {
//   return this.router.url.includes('premios-en-juego') ||
//          this.router.url.includes('resultado') ||
//          this.router.url.includes('sorteo-iniciado') ||
//          this.router.url.includes('pozo-estimado');
// }

  ngOnDestroy(): void {
    this.suscripcionActualizacion.unsubscribe();
  }

}
