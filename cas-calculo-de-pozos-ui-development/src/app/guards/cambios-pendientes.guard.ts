// src/app/guards/cambios-pendientes.guard.ts
import { CanDeactivateFn } from '@angular/router';
import { ExtraccionManualComponent } from '../components/pages/extraccion/extraccion-manual/extraccion-manual.component';
import { PopupGuardarExtraccionComponent } from '../components/pages/extraccion/popup-guardar-extraccion/popup-guardar-extraccion.component';
import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { map } from 'rxjs';
import { SimulacionComponent } from '../components/pages/simulacion/simulacion.component';

export const cambiosPendientesGuard: CanDeactivateFn<ExtraccionManualComponent> =
  (component, currentRoute, currentState, nextState) => {

    let indicesExtraccionesSinGuardar = component.mostrarCambiosSinGuardar();
    if (indicesExtraccionesSinGuardar.length > 0) {
      let extracciones: any[] = [];
      for(let i = 0;i<indicesExtraccionesSinGuardar.length;i++){
        extracciones.push(component.extracciones[indicesExtraccionesSinGuardar[i]])
      }
      const dialog = inject(MatDialog);
      const dialogRef = dialog.open(PopupGuardarExtraccionComponent, {
        data: { 
          extracciones: extracciones,
          indicesExtraccionesAGuardar: indicesExtraccionesSinGuardar
        },
        disableClose: true
      })
      return dialogRef.afterClosed().pipe(
        map((res) => res === true) 
      );
    }
    return true
  };

  export const simulacionCambiosPendientesGuard: CanDeactivateFn<SimulacionComponent> =
  (component) => {

    if (!component.hayCambiosSinGuardar()) {
      return true;
    }

    return confirm(
      'Hay un pozo objetivo ingresado que no fue guardado. ¿Desea salir sin guardar los cambios?'
    );
  };