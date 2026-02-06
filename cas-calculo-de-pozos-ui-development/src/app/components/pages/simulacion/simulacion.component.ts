import { Component, OnInit } from '@angular/core';
import { UtilsService } from 'src/app/services/utils.service';
import { FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { EstimacionApuestasService } from 'src/app/services/estimacion-apuestas/estimacion-apuestas.service';
import { Producto } from 'src/app/interfaces/producto';
import { DetalleSimulacionSorteoDialog } from '../../shared/detalle-simulacion-sorteo-dialog/detalle-simulacion-sorteo-dialog';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { Subject, takeUntil } from 'rxjs';
import { PozosEscenarios } from 'src/app/interfaces/pozos-escenarios';
export interface FilaEscenario {
  tradicional: string;
  laSegunda: string;
  laRevancha: string;
  pozoResultante: number;
  alcanza?: number | null;
  nombreEscenario?: string;
}

export interface PozoFuturo {
  nroSorteo: number;
  escenario: string;
  apuestasEstimadas: number;
  modalidadDesc: string;
  premioDesc: string;
  pozoEstimado: number;
}


export interface Premio {
  asegurado: number;
  modalidad: string;
  de_premio: string;
  id: string;
  name: string;
  sor_premio_id_c: string;
  importe_pozo: number;
  importe_pozo_rec: number;
  apuestas: number;
  resto_sorteo: number; 
  dec_sorteo: number;
  noventaporciento_inc_sorteo_mas_1: number;
  base_sorteo_mas_2: number; 
  inc_sorteo_mas_2?: number;
}

@Component({
  selector: 'app-simulacion',
  templateUrl: './simulacion.component.html',
  styleUrls: ['./simulacion.component.css'],
})
export class SimulacionComponent implements OnInit {
  escenariosVista: { nombre: string; pozo: number }[] = [];
  nroSorteocerrado!: number;
  nroSorteoMasDos!: number;
  apuestasEstimadasN1: number;
  nroSorteoN1: number;
  nroSorteoN2: number;
  loading = false;
  mensaje: string = '';
  producto: Producto;
  productosDisponibles: Producto[] = [];
  filaEscenario1: number[] = [];
  public apuestasEsperadas: number = 0;
  public dataSource: FilaEscenario[] = [];
  public displayedColumns: string[] = ['escenario','tradicional', 'laSegunda', 'laRevancha', 'pozoResultante', 'alcanza']
  public formulario: FormGroup
  public usuario: string;
  public pozoEnJuego: number = 0;
  public sorteoEnJuego: SorteoNavbar | null;
  public premiosJuegoActual: Premio[];
  public pozoFuturoData: PozosEscenarios[] = []; 
  private destroy$ = new Subject<void>();
  public esBrinco = false;
  public pozoObjetivoModificado = false;

  public headerLabels: Record<string, string> = {
    tradicional: 'Tradicional',
    laSegunda: 'La Segunda',
    laRevancha: 'Revancha',
    pozoResultante: 'Pozo Resultante',
    alcanza: 'Alcanza',
  };

  public constructor(
    private _utilsService: UtilsService,
    private dialog: MatDialog,
    private estimacionApuestasService: EstimacionApuestasService,
  ) {
    this.usuario = this._utilsService.getLS('USERID');

    this.formulario = new FormGroup({
      pozoObjetivo: new FormControl(''),
    });
  }

  ngOnInit(): void {
    this.obtenerProductos();
    this.formatearPozo();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


  seleccionarProducto(sorteo: Producto) {
    this.loading = true;
    this.producto = sorteo;

    const desc = (sorteo?.name || '').toString().toLowerCase();
    this.esBrinco = desc.includes('brinco');
    
    if (this.esBrinco) {
      this.displayedColumns = ['escenario', 'tradicional', 'laSegunda', 'pozoResultante', 'alcanza'];
      this.headerLabels['laSegunda'] = 'Junior';
    } else {
      this.displayedColumns = ['escenario', 'tradicional', 'laSegunda', 'laRevancha', 'pozoResultante', 'alcanza'];
      this.headerLabels['laSegunda'] = 'La Segunda';
    }
    this.obtenerPozoFuturo(this.producto.id_juego);
  }


  obtenerProductos(): void {
    this.estimacionApuestasService.obtenerProductos().subscribe((data: Producto[]) => {
      if (data.length == 0) {
        this.loading = false;
        this.mensaje = 'No existen sorteos';
        this.producto = null as any;
      } else {
        this.seleccionarProducto(data[0]);
        this.productosDisponibles = data;
        this.loading = false;
      }
    });
  }

  obtenerPozoFuturo(idJuego: number): void {
    this.estimacionApuestasService.obtenerPozoFuturo(idJuego, this.usuario).subscribe((data: any[]) => {
      if (!data || data.length === 0) return;
      this.pozoFuturoData = data;

      const nroMayor = Math.max(...data.map(d => d.nrosorteo));
      this.nroSorteocerrado = nroMayor;
      const registroMayor = data.find(d => d.nrosorteo === nroMayor);
      const registroN1 = data.find(d => d.nrosorteo === this.nroSorteocerrado);

      this.apuestasEsperadas = Number(registroN1?.apuestasN1) || 0;
      this.apuestasEstimadasN1 = Number(registroN1?.apuestasN2) || 0;
      
      this.nroSorteoN1 = registroN1?.sorteoN1;
      this.nroSorteoN2 = registroN1?.sorteoN2;

      this.nroSorteoMasDos = this.nroSorteocerrado + 2;

      this.actualizarTabla(data);
      this.obtenerPozoActual(idJuego, this.nroSorteoN1);
      this.obtenerPozoObjetivo(idJuego, this.nroSorteoMasDos); 
    });
  }

  obtenerPozoActual(idJuego: number, nroSorteo: number): void {
    this.pozoEnJuego = 0;
    
    this.estimacionApuestasService.obtenerPozoN1(idJuego,nroSorteo,this.usuario).subscribe({
      next: (data: any[]) => {
        if (!data || data.length === 0) return;
        const apuestasEsperadas = Number(data[0].apuestas_n_mas1) || 0;
        const apuestasEstimadas =Number(data[0].apuestas_n_mas2) || 0;
        const n1 = data[0].sorteoN1;
        const n2 = data[0].sorteoN2;

        this.nroSorteoN1 = n1;
        this.nroSorteoN2 = n2;
        this.apuestasEstimadasN1 = apuestasEstimadas;
        this.apuestasEsperadas = apuestasEsperadas;
        
        this.premiosJuegoActual = data.map((item: any) => {
          const premioMapeado: Premio = {
            ...item, 
            resto_sorteo: Number(item.resto_sorteo),
            dec_sorteo: Number(item.dec_sorteo),
            noventaporciento_inc_sorteo_mas_1: Number(item.noventaporciento_inc_sorteo_mas_1),
          };
          return premioMapeado;
        });

        this.premiosJuegoActual.forEach(premio => {
          const resto = premio.resto_sorteo;
          const decremento = premio.dec_sorteo;
          const incremento = premio.noventaporciento_inc_sorteo_mas_1;
          const base2 = premio.base_sorteo_mas_2;

          let  importeCalculado = resto - decremento + incremento;
          let  importeMostrar = importeCalculado
          

          if (premio.de_premio === '1° Premio') {
            const incrementoAl100 = incremento / 0.9;
            const diezPorCiento = incrementoAl100 * 0.1;
            importeMostrar = base2 + diezPorCiento;
          }
          this.pozoEnJuego += importeMostrar;
        });
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
      }
    });
}

  obtenerPozoObjetivo(idJuego: number, nroSorteo: number): void {
    this.estimacionApuestasService.obtenerPozoObjetivo(idJuego,nroSorteo, this.usuario).subscribe({
      next: (data:any) => {
        if (data && data.length > 0) {
          const pozoAdividir = Number(data);
          const pozo = pozoAdividir / 100;
          this.formulario.get('pozoObjetivo')?.setValue(this.formatearNumero(pozo));

          this.actualizarPozo();
        } else {
          this.formulario.get('pozoObjetivo')?.setValue('');
          this.actualizarPozo();
        }
      },
      error: () => {
        this.formulario.get('pozoObjetivo')?.setValue('');
      },
    });
  }

  guardarPozoObjetivo(): void {
    const valor = this.formulario.get('pozoObjetivo')?.value;
    if (!valor) return;
    const pozoObjetivo = Number(valor.replace(/\./g, ''));

    this.estimacionApuestasService.guardarPozoObjetivo(this.producto.id_juego, this.nroSorteoMasDos, this.usuario,pozoObjetivo).subscribe({
      next: () => {
        this.pozoObjetivoModificado = false;
        this._utilsService.openSnackBar('Pozo objetivo guardado correctamente');
      },
      error: () => {
        this._utilsService.openSnackBar('Error al guardar pozo objetivo');
      }
    });
  }

  formatearPozoInput(): void {
    this.pozoObjetivoModificado = true;
  }

  hayCambiosSinGuardar(): boolean {
    return this.pozoObjetivoModificado;
  }

  formatearPozo(): void {
    const control = this.formulario.get('pozoObjetivo');
    if (!control) return;

    control.valueChanges.subscribe((valor) => {
      if (valor === null || valor === undefined || valor === '') {
        this.actualizarPozo();
        return;
      }

      const limpio = valor.toString().replace(/\D/g, '');
      const formateado = this.formatearNumero(limpio);

      control.setValue(formateado, { emitEvent: false });
      this.actualizarPozo();
    });
  }

  actualizarPozo() {
    const valor = this.formulario.controls['pozoObjetivo'].value;

    if (!valor) {
      this.dataSource.forEach(dato => dato.alcanza = null);
      this.dataSource = [...this.dataSource];
      return;
    }

    const pozoObjetivo = parseInt(valor.toString().replace(/\./g, ''), 10);

    if (isNaN(pozoObjetivo) || pozoObjetivo === 0) {
      this.dataSource.forEach(dato => dato.alcanza = null);
      this.dataSource = [...this.dataSource];
      return;
    }

    this.dataSource.forEach((dato) => {
      const pozoResultanteNumerico = Number(dato.pozoResultante) || 0;

      if (pozoResultanteNumerico === 0) {
        dato.alcanza = null;
        return; 
      }

      let resultado = pozoResultanteNumerico - pozoObjetivo; 

      if (resultado < 0) {
          dato.alcanza = Math.abs(resultado);
      } else {
          dato.alcanza = null;
      }
    });
    this.dataSource = [...this.dataSource];
  }


  formatearNumero(valor: string | number): string {
    if (valor === null || valor === undefined) {
      return '0';
    }
    const soloNumeros = valor.toString().replace(/\D/g, '');
    return soloNumeros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  mostrarDetalleEscenario(escenario: FilaEscenario) {
    const escenariosIconos = {
        tradicional: escenario.tradicional,
        laSegunda: escenario.laSegunda,
        laRevancha: escenario.laRevancha,
    };

    const calcularMontoPremioDetalle = (item: any, modalidadIcono: 'cancel' | 'check_circle') => {
      const base = Number(item.base_sorteo_mas_2 ?? 0); 
      const incremento = Number(item.inc_sorteo_mas_2 ?? 0);
      const asegurado = Number(item.asegurado ?? 0);
      
      let montoCalculado = 0;

      if (modalidadIcono === 'cancel' && (item.de_premio.includes('1° Premio') ||item.de_premio.includes('Estímulo')) ) {
        montoCalculado = base + incremento;
      } else if(modalidadIcono === 'cancel'){
        montoCalculado = incremento
      } else if (modalidadIcono === 'check_circle') {
        montoCalculado = incremento;
      }
      
      return Math.max(montoCalculado, asegurado);
    };

    const premiosAgrupadosPorModalidad: { [key: string]: { titulo: string; valor: string }[] } = {};

    (this.premiosJuegoActual || []).forEach((item: any) => {

      const modalidadTitulo = (item.modalidad || '').toUpperCase(); 
      
      if (modalidadTitulo.includes('SIEMPRE SALE') || modalidadTitulo.includes('EXTRA')) {
          return; 
      }

      let nombreModalidad: string = '';

      if (modalidadTitulo.includes('TRADICIONAL LA SEGUNDA DEL QUINI')) {
          nombreModalidad = 'La Segunda';
      } else if (modalidadTitulo.includes('TRADICIONAL')) {
          nombreModalidad = 'Tradicional';
      } else if (modalidadTitulo.includes('REVANCHA')) {
          nombreModalidad = 'Revancha';
      } 

      if (nombreModalidad) {

        const iconoModalidad = nombreModalidad === 'Tradicional' ? escenariosIconos.tradicional as 'cancel' | 'check_circle' : 
                              nombreModalidad === 'La Segunda' ? escenariosIconos.laSegunda as 'cancel' | 'check_circle' :
                              escenariosIconos.laRevancha as 'cancel' | 'check_circle';

        const monto = calcularMontoPremioDetalle(item, iconoModalidad);

        const premioDetalle = {
            titulo: item.de_premio, 
            valor: this.formatearMonto(monto)
        };

        if (!premiosAgrupadosPorModalidad[nombreModalidad]) {
            premiosAgrupadosPorModalidad[nombreModalidad] = [];
        }
        
        premiosAgrupadosPorModalidad[nombreModalidad].push(premioDetalle);
      }
    });
    
    const seccionesModalidades = Object.keys(premiosAgrupadosPorModalidad).sort((a, b) => {

      const orden = ['Tradicional', 'La Segunda', 'Revancha'];
      return orden.indexOf(a) - orden.indexOf(b);
    }).map(modalidad => ({

      titulo: modalidad,
      tipo: 'lista', 
      items: premiosAgrupadosPorModalidad[modalidad]
    }));

  const tituloDialogo = escenario.nombreEscenario || 'Detalle de Escenario';
  const pozoFormateado = this.formatearMonto(escenario.pozoResultante); 

  const data = {
      encabezado: {
          titulo: tituloDialogo,
      },
      secciones: [
          {
              titulo: 'Pozo Resultante',
              tipo: 'valor',
              valor: pozoFormateado,
          },
          {
              titulo: 'División de Premios',
              tipo: 'modalidades',
              modalidades: seccionesModalidades, 
          },
      ],
    };
    const dialogRef = this.dialog.open(DetalleSimulacionSorteoDialog, {
      data,
      width: '950px',
      panelClass: 'dialog-detalle-escenario',
    });
  }


  formatearMonto(monto: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(monto);
  }

  mostrarDetallePozoFijo(): void {
    const pozoFormateado = this.formatearMonto(this.pozoEnJuego);

    const premiosAgrupados = this.premiosJuegoActual.reduce((acc, premio) => {
      const modalidad = premio.modalidad;
      const resto = premio.resto_sorteo;
      const decremento = premio.dec_sorteo;
      const incremento = premio.noventaporciento_inc_sorteo_mas_1;
      const asegurado = premio.asegurado;
      const base2 = premio.base_sorteo_mas_2;

      let  importeCalculado = resto - decremento + incremento;
      let  aMostrar = importeCalculado
      
      if (premio.de_premio === '1° Premio') {
        const incrementoAl100 = incremento / 0.9;
        const diezPorCiento = incrementoAl100 * 0.1;
        aMostrar = base2 + diezPorCiento;
      }
      const importeFinal = Math.max(aMostrar, asegurado);
      if (!acc[modalidad]) {
        acc[modalidad] = 0;
      }
      acc[modalidad] += importeFinal;

      return acc;
    }, {} as { [key: string]: number });

    const modalidadesAExcluir: string[] = ['SIEMPRE SALE', 'EXTRA'];

    const desglosePozoActual = Object.keys(premiosAgrupados)
    .filter(modalidad => !modalidadesAExcluir.includes(modalidad.toUpperCase()))
    .map(modalidad => {
      const valorSumado = premiosAgrupados[modalidad];
      const importeFormateado = this.formatearMonto(valorSumado)
      return {
        titulo: modalidad,
        valor: importeFormateado
      };
    });

    const data = {
      encabezado: {
        titulo: 'Pozo en Juego ',
      },
      secciones: [
        {
            titulo: 'POZO ACTUAL TOTAL',
            tipo: 'valor',
            valor: pozoFormateado,
        },
        {
             titulo: 'Desglose del Pozo',
            tipo: 'lista',
            items: desglosePozoActual,
        }
      ],
    };
    const dialogRef = this.dialog.open(DetalleSimulacionSorteoDialog, {
      data,
      width: '500px',
      panelClass: 'dialog-detalle-escenario',
    });
  }


  actualizarTabla(data: any[]) {
    const iconosPorNombreMap: { [key: string]: { tradicional: string; laSegunda: string; laRevancha: string; } } = {
      "Todo Vacante": { tradicional: 'cancel', laSegunda: 'cancel', laRevancha: 'cancel' },
      "Vacante Tradicional": { tradicional: 'cancel', laSegunda: 'check_circle', laRevancha: 'check_circle' },
      "Vacante La Segunda del Quini": { tradicional: 'check_circle', laSegunda: 'cancel', laRevancha: 'check_circle' },
      "Vacante Revancha": { tradicional: 'check_circle', laSegunda: 'check_circle', laRevancha: 'cancel' },
      "Vacante Tradicional y La Segunda del Quini": { tradicional: 'cancel', laSegunda: 'cancel', laRevancha: 'check_circle' },
      "Vacante Tradicional y Revancha": { tradicional: 'cancel', laSegunda: 'check_circle', laRevancha: 'cancel' },
      "Vacante La Segunda del Quini y Revancha": { tradicional: 'check_circle', laSegunda: 'cancel', laRevancha: 'cancel' },
      "Inicial (sin vacantes)": { tradicional: 'check_circle', laSegunda: 'check_circle', laRevancha: 'check_circle' },
    };

    const nuevasFilas: FilaEscenario[] = [];

    data.forEach((item: any) => {

      const nombreEscenario = item.nombre_escenario;
      
      const iconos = iconosPorNombreMap[nombreEscenario]; 

      if (iconos) {

        const nuevaFila: FilaEscenario = {
          nombreEscenario: nombreEscenario,
          pozoResultante: Number(item.monto_escenario) || 0,
          tradicional: iconos.tradicional,
          laSegunda: iconos.laSegunda,
          laRevancha: iconos.laRevancha,
          alcanza: null,
          };
          nuevasFilas.push(nuevaFila);
      } else {
      }
    });

    let filasParaMostrar = nuevasFilas;

    if (this.esBrinco) {
      const escenariosPermitidos = ['Todo Vacante', 'Inicial (sin vacantes)'];
      
      filasParaMostrar = nuevasFilas.filter(fila => 
        escenariosPermitidos.includes(fila.nombreEscenario || '')
      );  
  
    } else {

    }
    this.dataSource = [...filasParaMostrar];

    this.actualizarPozo();
  }

  imprimirEscenarios(){
    this.estimacionApuestasService.imprimirEscenarios(this.nroSorteocerrado,this.producto.id_juego)
  }
}
