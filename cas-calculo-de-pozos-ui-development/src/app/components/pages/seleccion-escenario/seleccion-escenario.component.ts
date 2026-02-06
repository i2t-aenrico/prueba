import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { SeleccionEscenarioService } from 'src/app/services/seleccion-escenario/seleccion-escenario.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { UtilsService } from 'src/app/services/utils.service';
import { ModalidadPremio } from 'src/app/interfaces/modalidad-premio';
interface Modalidad {
  modalidad: string;
  acumulado_ult_sorteo: number;
  inc_prx_sorteo: number;
  asegurado: number;
  pozoSinGanador: number;
  pozoConGanador: number;
  esConGanador: boolean;
}
@Component({
  selector: 'app-seleccion-escenario',
  templateUrl: './seleccion-escenario.component.html',
  styleUrls: ['./seleccion-escenario.component.css'],
  providers: [CurrencyPipe],
})
export class SeleccionEscenarioComponent implements OnInit {
  modalidadesPremios: ModalidadPremio[];
  modalidadesParaLista: Modalidad[] = [];
  loading: boolean = false;
  mensaje: string = 'Cargando...';
  pozoVacanteSRedondeado: number = 0;
  pozoVacanteRedondeado: number = 0;
  constructor(
    private seleccionEscenarioService: SeleccionEscenarioService,
    private sorteoStateService: SorteoStateService,
    private utilService: UtilsService
  ) {}
  ngOnInit(): void {
    this.sorteoStateService.sorteoActual$.subscribe({
      next: (sorteoState) => {
        this.loading = false;
        this.mensaje = 'Cargando';
        if (sorteoState != null) {
          this.obtenerPremios(sorteoState.nrosorteo, sorteoState.idjuego);
        }
      },
      error: (error) => {
        this.utilService.openSnackBar('Error obteniendo el sorteo actual');
        this.loading = true;
      },
    });
  }
  private obtenerPremios(nroSorteo: number, idJuego: number) {
    this.seleccionEscenarioService
      .obtenerPremios(nroSorteo, idJuego)
      .subscribe({
        next: (res) => {
          this.modalidadesPremios = res;
          this.inicializarLista();
          this.loading = true;
        },
        error: (error) => {
          this.utilService.openSnackBar('Error obteniendo los datos');
        },
      });
  }
  private inicializarLista() {
    const premiosQueFuerzanConGanadorPorNombre = [
      '2° Premio',
      '3° Premio',
      '4° Premio',
    ];

    const modalidadesQueFuerzanConGanador = [
      'SIEMPRE SALE',
      'EXTRA',
      'JUNIOR SIEMPRE SALE',
      'JUNIOR',
    ];

    const mapa = new Map<string, Modalidad>();
    let pozoTotalInicial = 0;

    this.modalidadesPremios.forEach((item: ModalidadPremio) => {
      let valorInicialItem: number;
      let esInicialConGanador: boolean;

      const pozoConGanadorCalculado =
        item.inc_prx_sorteo > item.asegurado
          ? item.inc_prx_sorteo
          : item.asegurado;

      let pozoSinGanadorCalculado: number;

      const esPremioFuerzaConGanador =
        premiosQueFuerzanConGanadorPorNombre.includes(item.de_premio);
      const esModalidadFuerzaConGanador =
        modalidadesQueFuerzanConGanador.includes(item.modalidad);

      if (
        esPremioFuerzaConGanador ||
        item.modalidad == 'SIEMPRE SALE' ||
        item.modalidad == 'JUNIOR SIEMPRE SALE' ||
        item.modalidad == 'JUNIOR'
      ) {
        // 2° y 3° Premio (no acumulan)
        esInicialConGanador = true;
        pozoSinGanadorCalculado = pozoConGanadorCalculado;
      } else {
        // Premios que sí acumulan (1° Premio, Estímulo general, REVANCHA)

        const modalidadValor = item.acumulado_ult_sorteo + item.inc_prx_sorteo;
        pozoSinGanadorCalculado =
          modalidadValor > item.asegurado ? modalidadValor : item.asegurado;

        esInicialConGanador = false;
      }

      if (esPremioFuerzaConGanador || esModalidadFuerzaConGanador) {
        //  CON GANADOR (2°/3°, SIEMPRE SALE, EXTRA)
        valorInicialItem = pozoConGanadorCalculado;

        esInicialConGanador = true;

        if (
          (item.modalidad === 'SIEMPRE SALE' ||
            item.modalidad == 'JUNIOR SIEMPRE SALE' ||
            item.modalidad == 'JUNIOR SIEMPRE SALE') &&
          item.de_premio.trim() === 'Estímulo'
        ) {
          valorInicialItem = 0;
        }
      } else {
        // 2. Inicia SIN GANADOR (TRADICIONAL, REVANCHA, 1° Premio, Estímulo)
        valorInicialItem = pozoSinGanadorCalculado;

        esInicialConGanador = false;
      }

      if (!mapa.has(item.modalidad)) {
        mapa.set(item.modalidad, {
          modalidad: item.modalidad,
          acumulado_ult_sorteo: item.acumulado_ult_sorteo,
          inc_prx_sorteo: item.inc_prx_sorteo,
          asegurado: item.asegurado,
          pozoSinGanador: pozoSinGanadorCalculado,
          pozoConGanador: pozoConGanadorCalculado,
          esConGanador: esInicialConGanador,
        });

        pozoTotalInicial += valorInicialItem;
      } else {
        const existente = mapa.get(item.modalidad) as Modalidad;

        existente.pozoSinGanador += pozoSinGanadorCalculado;
        existente.pozoConGanador += pozoConGanadorCalculado;

        if (esInicialConGanador) {
          existente.esConGanador = true;
        }
        pozoTotalInicial += valorInicialItem;
      }
    });

    this.modalidadesParaLista = [...mapa.values()];

    this.pozoVacanteSRedondeado = pozoTotalInicial;
    this.pozoVacanteRedondeado = this.redondearPozoVacante(
      this.pozoVacanteSRedondeado,
      -8
    );
  }
  calcularMonto(modalidad: Modalidad, event: MatCheckboxChange): void {
    const isChecked = event.checked;
    let pozoSinRedondear: number = 0;
    if (isChecked) {
      pozoSinRedondear =
        this.pozoVacanteSRedondeado -
        modalidad.pozoSinGanador +
        modalidad.pozoConGanador;
    } else {
      pozoSinRedondear =
        this.pozoVacanteSRedondeado -
        modalidad.pozoConGanador +
        modalidad.pozoSinGanador;
    }
    this.pozoVacanteSRedondeado = pozoSinRedondear;
    this.pozoVacanteRedondeado = this.redondearPozoVacante(
      pozoSinRedondear,
      -8
    );
  }
  private redondearPozoVacante(
    pozoSinRedondear: number,
    posicionNegativa: number
  ): number {
    const factorPotencia = Math.pow(10, Math.abs(posicionNegativa));
    const dividido = pozoSinRedondear / factorPotencia;
    const redondeadoEntero = Math.round(dividido);
    const resultado = redondeadoEntero * factorPotencia;
    return resultado;
  }
  imprimirEscenarios() {
    this.seleccionEscenarioService.imprimirEscenarios(
      this.sorteoStateService.getSorteoActual()?.nrosorteo as number,
      this.sorteoStateService.getSorteoActual()?.idjuego as number
    );
  }
}
