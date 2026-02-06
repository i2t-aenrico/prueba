import { Component, Input, LOCALE_ID, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Apuesta } from 'src/app/interfaces/apuesta';
import { Producto } from 'src/app/interfaces/producto';
import { EstimacionApuestasService } from 'src/app/services/estimacion-apuestas/estimacion-apuestas.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { UtilsService } from 'src/app/services/utils.service';
import { registerLocaleData } from '@angular/common';
import localeEsAr from '@angular/common/locales/es-AR';

registerLocaleData(localeEsAr, 'es-AR');

@Component({
  selector: 'app-estimacion-apuestas',
  templateUrl: './estimacion-apuestas.component.html',
  styleUrls: ['./estimacion-apuestas.component.css'],
  providers: [{ provide: LOCALE_ID, useValue: 'es-AR' }],
})
export class EstimacionApuestasComponent implements OnInit {
  apuestaEstimadaForm: FormGroup;

  loading = false;
  mensaje: string = '';

  nroUltimoSorteo: number = 0;

  producto: Producto;

  apuestaEstimada: Apuesta;
  apuestaAnteriores: Apuesta[];
  productosDisponibles: Producto[] = [];

  constructor(
    private fb: FormBuilder,
    private sorteoState: SorteoStateService,
    private estimacionApuestasService: EstimacionApuestasService,
    public utilsService: UtilsService
  ) {
    this.apuestaEstimadaForm = this.fb.group({
      apuestaEstimada: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.obtenerProductos();
  }

  formatearNumeroCampo(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    let valorInput: string = inputElement.value;


    valorInput = valorInput.replace(/\s+/g, '');
    valorInput = valorInput.replace(/[^\d.,]/g, '');

    let valorLimpio = valorInput.replace(/[.,]/g, '');


    if (valorLimpio === '') {
      this.apuestaEstimadaForm
        .get('apuestaEstimada')
        ?.setValue('', { emitEvent: false });
      inputElement.value = '';
      return;
    }


    const numero = Number(valorLimpio);


    if (isNaN(numero)) {
      this.apuestaEstimadaForm
        .get('apuestaEstimada')
        ?.setValue('', { emitEvent: false });
      inputElement.value = '';
      return;
    }

    const valorFormateadoFinal = numero.toLocaleString('es-AR', {
      useGrouping: true,
      maximumFractionDigits: 0,
    });

    inputElement.value = valorFormateadoFinal;

    this.apuestaEstimadaForm
      .get('apuestaEstimada')
      ?.setValue(valorFormateadoFinal, { emitEvent: false });
  }

  seleccionarProducto(sorteo: Producto) {
    this.producto = sorteo;
    this.cargarApuestasAnteriores(this.producto.id_juego);
  }

  insertarApuesta() {
    const apuestaEstimadaForm = this.desformatearNumero(
      this.apuestaEstimadaForm.get('apuestaEstimada')?.value
    );

    if (this.apuestaEstimadaForm.valid) {
      this.estimacionApuestasService
        .insertarApuestaEstimada(
          this.producto.id_juego,
          this.nroUltimoSorteo,
          apuestaEstimadaForm,
          '1'
        )
        .subscribe();
    }
  }

  private obtenerProductos(): void {
    this.estimacionApuestasService
      .obtenerProductos()
      .subscribe((data: Producto[]) => {
        if (data.length == 0) {
          this.loading = false;
          this.mensaje = 'No existen sorteos';
        } else {
          this.seleccionarProducto(data[0]);

          this.productosDisponibles = data.filter(
            (item) => item.id_juego == 13 || item.id_juego == 4
          );
        }
      });
  }

  private cargarApuestasAnteriores(idJuego: number): void {
    this.estimacionApuestasService
      .obtenerHistorialApuestas(idJuego, '1')
      .subscribe((data) => {
        if (data.length == 0) {
          this.loading = false;
          this.mensaje = 'No existen apuestas de sorteos anteriores';
        } else {
          const ultimoSorteo = data[data.length - 1];
          this.nroUltimoSorteo = ultimoSorteo.nrosorteo + 2;
          this.apuestaAnteriores = data;
          this.sugerirApuesta(idJuego, this.nroUltimoSorteo);
        }
      });
  }

  private desformatearNumero(valor: string): number {
    let valorSinComas = valor.replace(/,/g, '');
    let valorLimpio = valorSinComas.replace(/\./g, '');
    return Number(valorLimpio);
  }

  private sugerirApuesta(idJuego: number, nroSorteo: number): void {
    this.loading = true;
    this.estimacionApuestasService
      .obtenerEstimacionApuesta(idJuego, nroSorteo, '1')
      .subscribe((data) => {
        if (data === '0') {
          this.loading = false;
          this.mensaje = 'No existe estimacion de apuestas';
          this.apuestaEstimadaForm.get('apuestaEstimada')?.setValue('');
        } else {
          this.loading = true;
          this.apuestaEstimadaForm
            .get('apuestaEstimada')
            ?.setValue(this.formatearNumero(data.toString()));
        }
      });
  }

  //Formatea numero con separador de miles//
  private formatearNumero(numero: string): string {
    const numeroLimpio = numero.replace(/[^0-9]/g, '');

    const numeroNumerico = Number(numeroLimpio);
    if (isNaN(numeroNumerico)) {
      return '';
    }

    return numeroNumerico.toLocaleString('de-AR', {
      useGrouping: true,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }
}
