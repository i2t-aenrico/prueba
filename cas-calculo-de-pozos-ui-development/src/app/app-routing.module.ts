import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {LoginComponent} from "./components/pages/login/login.component";
import {MenuComponent} from "./components/pages/menu/menu.component";
import {AuthGuard} from "./guards/auth.guard";
import { SorteoModificarComponent } from './components/pages/sorteo-modificar/sorteo-modificar.component';
import { ExtraccionManualComponent } from './components/pages/extraccion/extraccion-manual/extraccion-manual.component';
import { EstimacionApuestasComponent } from './components/pages/estimacion-apuestas/estimacion-apuestas.component';
import { SimulacionComponent } from './components/pages/simulacion/simulacion.component';
import { SeleccionEscenarioComponent } from './components/pages/seleccion-escenario/seleccion-escenario.component';
import { SorteosDelDiaComponent } from './components/pages/sorteos-del-dia/sorteos-del-dia.component';
import { SorteoIniciadoComponent } from './components/pages/sorteo-iniciado/sorteo-iniciado.component';
import { PremiosEnJuegoComponent } from './components/pages/premios-en-juego/premios-en-juego.component';
import { ResultadoComponent } from './components/pages/resultado/resultado.component';
import { PozoEstimadoComponent } from './components/pages/pozo-estimado/pozo-estimado.component';
import { cambiosPendientesGuard } from './guards/cambios-pendientes.guard';
import { simulacionCambiosPendientesGuard } from './guards/cambios-pendientes.guard';
import { AutoridadesDelDiaComponent } from './components/pages/autoridades-del-dia/autoridades-del-dia.component';
import { SorteosDiaComponent } from './components/pages/sorteo/sorteos-dia/sorteos-dia.component';
import { BitacoraCargaComponent } from './components/pages/bitacora-carga-component/bitacora-carga.component';
import { ParametrosSorteoComponent } from './components/pages/parametros-sorteo/parametros-sorteo.component';

const routes: Routes = [
  {path: 'login', component: LoginComponent},
  {path: 'menu', component: MenuComponent, canActivate: [AuthGuard]},
  {path: 'acta-sorteo', component: SorteoModificarComponent, canActivate: [AuthGuard]},
  {path: 'carga-manual', component: ExtraccionManualComponent, canActivate:[AuthGuard], canDeactivate: [cambiosPendientesGuard]},
  {path:'estimacion-apuestas',component:EstimacionApuestasComponent,canActivate:[AuthGuard]},
  {path: 'simulacion-escenarios', component: SimulacionComponent, canActivate:[AuthGuard],canDeactivate: [simulacionCambiosPendientesGuard]},
  {path: 'seleccionar-escenario', component: SeleccionEscenarioComponent},
  {path: 'app-inicio-sorteo',component: SorteosDiaComponent,data: { modo: 'inicio' }, canActivate:[AuthGuard]},
  {path: 'sorteos-anteriores',component: SorteosDiaComponent,data: { modo: 'anteriores' }, canActivate:[AuthGuard]},
  {path: 'parametros-sorteo', component: ParametrosSorteoComponent, canActivate:[AuthGuard]},
  {
    path: 'sorteos-del-dia',
    component: SorteosDelDiaComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'sorteo-iniciado',
    component: SorteoIniciadoComponent,
  },
  {
    path: 'premios-en-juego',
    component: PremiosEnJuegoComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'resultado',
    component: ResultadoComponent,
    canActivate: [AuthGuard],
  },
  {
    path: 'pozo-estimado',
    component: PozoEstimadoComponent,
    canActivate: [AuthGuard],
  },

  {path:'autoridades-del-dia',component:AutoridadesDelDiaComponent, canActivate: [AuthGuard]},
  {path:'bitacora-carga', component: BitacoraCargaComponent, canActivate: [AuthGuard]},
  
  //la ruta comodin al final siempre
  {path: '**', pathMatch: 'full', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})


export class AppRoutingModule {
}
