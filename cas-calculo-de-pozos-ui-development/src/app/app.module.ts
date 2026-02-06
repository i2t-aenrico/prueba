import {APP_INITIALIZER, NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {LoginComponent} from './components/pages/login/login.component';
import {MatCardModule} from "@angular/material/card";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatInputModule} from "@angular/material/input";
import {MatButtonModule} from '@angular/material/button';
import {HTTP_INTERCEPTORS, HttpClientModule} from "@angular/common/http";
import {AppConfig} from "./app.config";
import {LoggerInterceptor} from "./interceptors/logger.interceptor";
import {MatIconModule} from "@angular/material/icon";
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatSnackBarModule} from "@angular/material/snack-bar";
import {MatExpansionModule} from "@angular/material/expansion";
import {MatTableModule} from "@angular/material/table";
import {MatPaginatorModule, PageEvent} from "@angular/material/paginator";
import {MatSortModule} from "@angular/material/sort";
import {MatSelectModule} from "@angular/material/select";
import {MatDatepickerModule} from "@angular/material/datepicker";
import {SharedModule} from "./components/shared/shared.module";
import {MatSidenavModule} from "@angular/material/sidenav";
import {MatListModule} from "@angular/material/list";
import {MatBadgeModule} from '@angular/material/badge';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRadioModule } from '@angular/material/radio';
import { MenuComponent } from './components/pages/menu/menu.component';
import { AuthInterceptorInterceptor } from './interceptors/auth-interceptor.interceptor';
import { SorteosDiaComponent } from './components/pages/sorteo/sorteos-dia/sorteos-dia.component';
import { ActaSorteoComponent } from './components/pages/acta-sorteo/acta-sorteo.component';
import { SorteoModificarComponent } from './components/pages/sorteo-modificar/sorteo-modificar.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ExtraccionManualComponent } from './components/pages/extraccion/extraccion-manual/extraccion-manual.component';
import { NavbarComponent } from './components/pages/navbar/navbar.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { EstimacionApuestasComponent } from './components/pages/estimacion-apuestas/estimacion-apuestas.component';
import { SimulacionComponent } from './components/pages/simulacion/simulacion.component';
import { AutoridadesDelDiaComponent } from './components/pages/autoridades-del-dia/autoridades-del-dia.component';
import { SeleccionEscenarioComponent } from './components/pages/seleccion-escenario/seleccion-escenario.component';
import { MatMenuModule } from '@angular/material/menu';
import { SorteoIniciadoComponent } from './components/pages/sorteo-iniciado/sorteo-iniciado.component';
import { SorteosDelDiaComponent } from './components/pages/sorteos-del-dia/sorteos-del-dia.component';
import { ResultadoComponent } from './components/pages/resultado/resultado.component';
import { PremiosEnJuegoComponent } from './components/pages/premios-en-juego/premios-en-juego.component';
import { PozoEstimadoComponent } from './components/pages/pozo-estimado/pozo-estimado.component';
import { PopupGuardarExtraccionComponent } from './components/pages/extraccion/popup-guardar-extraccion/popup-guardar-extraccion.component';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import { DetalleSimulacionSorteoDialog } from './components/shared/detalle-simulacion-sorteo-dialog/detalle-simulacion-sorteo-dialog';
import { BitacoraCargaComponent } from './components/pages/bitacora-carga-component/bitacora-carga.component';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatDialogModule } from '@angular/material/dialog';
import { SelectorSorteoDialogComponent } from './components/shared/modals/selector-sorteo-dialog/selector-sorteo-dialog.component';

import { ParametrosSorteoComponent } from './components/pages/parametros-sorteo/parametros-sorteo.component';
import { ParametrosQuiniComponent } from './components/pages/parametros-sorteo/parametros-quini/parametros-quini.component';
import { ParametrosBrincoComponent } from './components/pages/parametros-sorteo/parametros-brinco/parametros-brinco.component';




export function initConfig(config: AppConfig) {
  return () => config.load();
}

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    MenuComponent,
    SorteosDiaComponent,
    ActaSorteoComponent,
    SorteoModificarComponent,
    ExtraccionManualComponent,
    NavbarComponent,
    EstimacionApuestasComponent,
    SimulacionComponent,
    SeleccionEscenarioComponent,
    SorteosDelDiaComponent,
    SorteoIniciadoComponent,
    PremiosEnJuegoComponent,
    ResultadoComponent,
    PozoEstimadoComponent,
    PopupGuardarExtraccionComponent,
    AutoridadesDelDiaComponent,
    DetalleSimulacionSorteoDialog,
    BitacoraCargaComponent,
    SelectorSorteoDialogComponent,
    ParametrosSorteoComponent,
    ParametrosQuiniComponent,
    ParametrosBrincoComponent
  ],
  imports: [
    SharedModule,
    BrowserModule,
    AppRoutingModule,
    NoopAnimationsModule,
    MatCardModule,
    FormsModule,
    MatInputModule,
    ReactiveFormsModule,
    MatButtonModule,
    HttpClientModule,
    MatIconModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatExpansionModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatSelectModule,
    MatDatepickerModule,
    MatSidenavModule,
    MatListModule,
    MatBadgeModule,
    MatCheckboxModule,
    MatRadioModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    BrowserAnimationsModule,
    MatToolbarModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatCardModule,
    TextFieldModule,
    MatDialogModule
  ],
  providers: [
    AppConfig,
    {
      provide: APP_INITIALIZER,
      useFactory: initConfig,
      deps: [AppConfig],
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: LoggerInterceptor,
      multi: true
    },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptorInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})

export class AppModule {
}
