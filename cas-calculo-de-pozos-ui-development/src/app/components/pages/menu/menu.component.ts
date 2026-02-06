import { Component } from '@angular/core';
import { OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AppConfig } from 'src/app/app.config';
import { AuditoriaService } from 'src/app/services/auditoria.service';
import { MenuService } from 'src/app/services/menu/menu.service';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { UtilsService } from 'src/app/services/utils.service';
import { MatDialog } from '@angular/material/dialog';
import { DialogComponent } from '../../shared/dialog/dialog.component';
import { PublicacionExtractoService } from 'src/app/services/publicacion/publicacion-extracto.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { Subject, takeUntil } from 'rxjs';
import { ExtraccionService } from 'src/app/services/extraccion/extraccion.service';
import { DatosSorteoConfirmacion, PublicarExtractoDialogComponent } from '../../shared/publicar-extracto-dialog/publicar-extracto-dialog.component';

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
  interface GrupoMenu {
  nombre: string;
  orden: number;
  items: Menu[];
}

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit, OnDestroy {
  funciones: Menu[] = []
  menuFiltrado: GrupoMenu[] = [];
  private sub: Subscription;
  private sorteoActual: SorteoNavbar | null = null;
  destroy$ = new Subject<void>()
  constructor(
    private _auditoriaService: AuditoriaService,
    private _menuService: MenuService,
    private _utilService: UtilsService,
    private _extraccionService: ExtraccionService,
    private _router: Router,
    private appConfig: AppConfig,
    private publicacionService: PublicacionExtractoService,
    private sorteoStateService: SorteoStateService,
    private sorteoService: SorteoService,
    private dialog: MatDialog
  ){

  }

  ngOnInit() {
    this.sorteoService.getSorteosDiaExistentes(this._utilService.dateToString(new Date())!,'N','EXISTENTES');

    this.sorteoStateService.sorteoActual$.pipe(takeUntil(this.destroy$)).subscribe(data => this.sorteoActual = data)
    this.obtenerFuncionesMenu();
  }

  async navegar(url: string | null, nombre: string | null, idFuncion: string | null){

    if (url) {

      if (url.includes('#nro_sorteo#') || url.includes('#codigo_juego#') || url.includes('#jasper_url#')) {
        if (!this.sorteoActual) {

          return;
        }
        url = url
          .replace('#jasper_url#', this.appConfig.getConfig('jasper_url'))
          .replace('#nro_sorteo#', this.sorteoActual!.nrosorteo.toString())
          .replace('#codigo_juego#', this.sorteoActual!.idjuego.toString());
      }
      
      await this._auditoriaService.auditarNavegacion(url, nombre, idFuncion)

      if(url.includes("http")){
         window.open(url, '_blank');
      }
      else if (url.includes("publicar-extracto")){
        this.abrirModalPublicacion();
      }
      else{
        this._router.navigate(['/' + url]);
      }
      
    } else {
      this._utilService.openSnackBar("Función no disponible por el momento");
    }
  }

  obtenerFuncionesMenu(){
    const usuario = this._utilService.getLS('USERNICK');
    this._menuService.obtenerMenu(usuario).subscribe((response: Menu[]) => {
      this.funciones = response;
      const itemsOrdenados = response.map((item: Menu) => {
        const partes = item.grupoDescripcion.split('.');
        const numero = parseInt(partes[0], 10);
        const nombreGrupo = partes.slice(1).join('.');

        return {...item,
          orden: numero,
          grupoDescripcion: nombreGrupo.trim(),
        };
      }).sort((a, b) => a.orden - b.orden);

      const agrupado = itemsOrdenados.reduce((acc: any[], item: any) => {
        let grupo = acc.find(g => g.nombre === item.grupoDescripcion);
        if (!grupo) {
          grupo = { nombre: item.grupoDescripcion, orden: item.orden, items: [] };
          acc.push(grupo);
        }
        grupo.items.push(item);
        return acc;
      }, []);
      const menuAgrupado = agrupado.sort((a, b) => a.orden - b.orden);
      this.menuFiltrado = menuAgrupado.filter(a => a.nombre.toLowerCase() != 'a revisar')
    });
  }
  
  abrirModalPublicacion(){
    if (!this.sorteoActual) {
      this._utilService.openSnackBar("No hay sorteo actual para publicar.");
      return;
    }
    
    const datosParaModal: DatosSorteoConfirmacion = {
      titulo: "¿Desea confirmar la publicación?",
      mensajeDetalle: "Se publicará el extracto del siguiente sorteo: ",
      juegoDesc: this.sorteoActual.juegoDesc,
      nrosorteo: this.sorteoActual.nrosorteo,
      fecha: this.sorteoActual.fecha, 
    };
    
    const dialogRef = this.dialog.open(PublicarExtractoDialogComponent, {
      data: datosParaModal,
      panelClass: 'dialog-confirmacion', 
      width: '450px' 
    });
    
    dialogRef.afterClosed().subscribe(result =>{
      if(result === 1){ 
        // this.publicacionService.publicarExtracto();
        if(this.sorteoActual){
          this.publicacionService.actualizarEstadoSorteo(9, this.sorteoActual?.idjuego, this.sorteoActual?.nrosorteo);
        }else{
          this._utilService.openSnackBar("No se pudo publicar el extracto.");
        }
      }
    });
  }

  ngOnDestroy(){
    this.destroy$.next();
    this.destroy$.complete();
  }

}
