import { Component,ElementRef,OnInit, QueryList, ViewChild, ViewChildren  } from '@angular/core';
import { forkJoin, firstValueFrom  } from 'rxjs';
import { ExtraccionService } from 'src/app/services/extraccion/extraccion.service';
import { ExtractoBoldt } from 'src/app/services/extraccion/extraccion.service';
import { UtilsService } from 'src/app/services/utils.service';
import { Router } from '@angular/router';
import { Sorteo } from 'src/app/interfaces/sorteo';
import { SorteoService } from 'src/app/services/sorteo/sorteo.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { AfterViewInit } from '@angular/core';

import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
// import { CodigoJuego } from '../../../shared/constantes/extraccion-constantes';

export interface SorteoExtr{
  id: string;
  numero: number;
  horaInicio: string;
  fecha: string;
}
export interface ExtraccionSorteo {
  id_sorteo: string;
  idjuego: number;
  nrosorteo: number;
  fecha: string;
  hora: string;
  sorteado: string;
  id_producto: string;
  producto: string;
  idExtraccion: string;
  idJurisdiccion: string;
  esr_orden: number;
  esr_estado: string;
  jurisdiccion: string;
  extraccion: string;
  mex_modalidad: string;
  modalidad: string;
  mex_cantidad_ingresos: number;
  mex_admite_repetidos: string;
  mex_requiere_ubicacion: string;
  mex_cantidad_cifras: number;
  mex_valor_minimo: number;
  mex_valor_maximo: number;
  mex_proveedor_extracto: string;
  mex_consumidor_extracto: string;
}

export interface Extraccion {
  idSorteo: string;
  idJuego: number;
  cantidadIngresos: number;
  admiteRepetidos: number;
  cantidadCifras: number;
  valorMinimo: number;
  valorMaximo: number;
  idJurisdiccion: string;
  idExtraccion: string;
  inputs: Input[];
  extraccionValida: boolean;
  modalidad: string;
  cambiosSinGuardar: boolean;
}

export interface Input{
  id: string;
  valor: string | null;
  valido: boolean | null;
  orden: number | null;
}



@Component({
  selector: 'app-extraccion-manual',
  templateUrl: './extraccion-manual.component.html',
  styleUrls: ['./extraccion-manual.component.css']
})
export class ExtraccionManualComponent implements OnInit, AfterViewInit {
  private usuario: string;
  // modoPantalla -> A: para ingreso de extracciones, C: para el control de las extracciones contra la carga de BOLDT
  private modoPantalla: string;
  public datosSorteo: SorteoExtr;

  public extracciones: Extraccion[] = [];
  public editandoExtracciones: boolean = true;
  public extractosCoinciden: boolean;
  public resultadosComparacion: ExtractoBoldt[][] = [];
  // public resultadosComparacionPorOrdenBoldt: ExtractoBoldt[][] = [];
  public sorteosDelDiaExistente: SorteoNavbar | null = null;
  public loading: boolean = true;
  public loadingSorteo: boolean = true;
  public sorteoActivo: SorteoNavbar | null;
  public rutaLogo: string | null = null;
  public comparando: boolean = false;

  @ViewChildren('campo') campos!: QueryList<ElementRef<HTMLInputElement>>;
  // @ViewChild('botonComparar', { static: false }) botonComparar!: ElementRef;

  public constructor(
    private _extraccionService: ExtraccionService,
    private _utilsService: UtilsService,
    private router: Router,
    private sorteoService: SorteoService,
    private sorteoStateService: SorteoStateService
  ){
    this.usuario = this._utilsService.getLS("USERNICK");

  }

  ngOnInit(){
    this.modoPantalla = 'A';
    this.sorteoStateService.sorteoActual$.subscribe( respSorteo => {
      this.sorteoActivo = respSorteo;
      this.rutaLogo = 'assets/images/' + this.sorteoActivo?.juegoDesc+'.png';
      this.editandoExtracciones = true;
      this.resultadosComparacion = [];
      if(this.sorteoActivo != null){
        this.obtenerExtraccionManual();
      }
    })

  }

  ngAfterViewInit(): void {
    this.campos.changes.subscribe(() => {
      if (this.editandoExtracciones) {
        this.focusPrimerInputVacio();
      }
    });
  }


  //Carga los inputs de la pantalla
  obtenerExtraccionManual(){
    if(this.sorteoActivo !== null){
       this._extraccionService.verCfgSorteoModoExtraccion(this.sorteoActivo.idjuego, this.sorteoActivo.nrosorteo, 'E', "3").subscribe(
      {
        next: (res) => {
          if (res.length > 0) {
            this.datosSorteo = {
              id: res[0].idSorteo,
              numero: res[0].nrosorteo,
              horaInicio: res[0].horaInicio,
              fecha: res[0].fecha
            };

            this.extracciones = res.map(extraccion => ({
              cantidadIngresos: extraccion.cantidadIngresos,
              admiteRepetidos: extraccion.admiteRepetidos,
              cantidadCifras: extraccion.cantidadCifras,
              valorMinimo: extraccion.valorMinimo,
              valorMaximo: extraccion.valorMaximo,
              idExtraccion: extraccion.idExtraccion,
              idJuego: extraccion.idJuego,
              idSorteo: extraccion.idSorteo,
              idJurisdiccion: extraccion.idJurisdiccion,
              inputs: Array.from({ length: extraccion.cantidadIngresos }, () => ({
                id: '',
                valor: null,
                valido: null,
                orden: null
              })) as Input[],
              extraccionValida: false,
              modalidad: extraccion.modalidad,
              cambiosSinGuardar: false
            }));

            if (this.modoPantalla == 'A') {
              this.obtenerDatosDeExtraccion();
            }
          }
        },
        error: (err) => {
          this._utilsService.openSnackBar(
            "Error obteniendo extraccion manual: " + err
          );
        }
      });
    }

  }

  async obtenerExtraccionManualAux(): Promise<void> {
  if(this.sorteoActivo != null){
    try {
      const res = await firstValueFrom(
        this._extraccionService.verCfgSorteoModoExtraccion(this.sorteoActivo.idjuego, this.sorteoActivo.nrosorteo, 'E', "3")
      );

      if (res.length > 0) {
        // luego cambiar la asignación de datos del sorteo por el servicio correspondiente
        this.datosSorteo = {
          id: res[0].idSorteo,
          numero: res[0].nrosorteo,
          horaInicio: res[0].horaInicio,
          fecha: res[0].fecha
        };

        this.extracciones = res.map(extraccion => ({
          cantidadIngresos: extraccion.cantidadIngresos,
          admiteRepetidos: extraccion.admiteRepetidos,
          cantidadCifras: extraccion.cantidadCifras,
          valorMinimo: extraccion.valorMinimo,
          valorMaximo: extraccion.valorMaximo,
          idExtraccion: extraccion.idExtraccion,
          idJuego: extraccion.idJuego,
          idSorteo: extraccion.idSorteo,
          idJurisdiccion: extraccion.idJurisdiccion,
          inputs: Array.from({ length: extraccion.cantidadIngresos }, () => ({
            id: '',
            valor: null,
            valido: null,
            orden: null
          })) as Input[],
          extraccionValida: false,
          modalidad: extraccion.modalidad,
          cambiosSinGuardar: false
        }));

        if (this.modoPantalla == 'A') {
          this.obtenerDatosDeExtraccion();
        }
      }
      else{
        setTimeout(() => {
          this.obtenerExtraccionManualAux();
        }, 5000);
      }

    } catch (error) {
      console.error("Error en obtenerExtraccionManual", error);
    }
  }

}

  obtenerDatosDeExtraccion(){
    let llamadasAServicio = Array.from({ length: this.extracciones.length}, (_,i) =>
      this._extraccionService.obtenerDatosExtraccion("G", this.extracciones[i].idSorteo, this.extracciones[i].idJurisdiccion, this.extracciones[i].idExtraccion, this._utilsService.getLS("USERID"))
    );

    forkJoin(llamadasAServicio).subscribe({
       next: (resultados) => {
        for(let i = 0;i<resultados.length;i++){
          if(resultados[i].length > 1){
            this.extracciones[i].inputs = resultados[i];
          }

        }

      }
    });

  }

  //Saca el modo edicion, deshabilita los inputs y compara las extracciones cargadas con las del servicio
  async compararExtracciones() {

    document.getElementById('boton-comparar')?.blur();
    const usuario = this._utilsService.getLS('USERID');

    if (!usuario) {
      this._utilsService.openSnackBar("No se identificó el usuario, inicie sesión.");
      return;
    }
    this.comparando = true;

    this.editandoExtracciones = false;
    this.resultadosComparacion = [];

    try {
      for (const ext of this.extracciones) {
        const resultado = await firstValueFrom(
          this._extraccionService.obtenerResultadosParaComparar(
            ext.idSorteo,
            ext.idJurisdiccion,
            ext.idExtraccion,
            usuario
          )
        );
        this.resultadosComparacion.push(resultado);
      }

      this.ordenarResultadosComparacion();
      
      // Evaluar errores
      const hayErrores = this.resultadosComparacion.some(r =>
        r.some((fila: ExtractoBoldt) => fila.estado === 'Err')
      );

      if (hayErrores) {
        this._utilsService.openSnackBar('Se encontraron diferencias, por favor revise nuevamente.');
        this.extractosCoinciden = false;
      } else {
        this._utilsService.openSnackBar('Comparación realizada con éxito');
        this.extractosCoinciden = true;
      }
      this.comparando = false;

    } catch (err) {
      // console.error('Error:', err);
      this._utilsService.openSnackBar('Error de comunicación con el servidor.');
      this.comparando=false;
    }
  }



  ordenarResultadosComparacion(): void {
    this.resultadosComparacion = this.resultadosComparacion.map(extraccion =>
      [...extraccion].sort(
        (a, b) => Number(a.pos1) - Number(b.pos1)
      )
    );
  }

  tieneErroresExtraccion(indiceExtraccion: number):boolean{
    return this.resultadosComparacion[indiceExtraccion]?.some(
    (fila: ExtractoBoldt) => fila?.estado === 'Err');
  }

  volver(){
    this.editandoExtracciones = !this.editandoExtracciones;
  }


  guardarExtraccion(indiceExtraccion: number, indiceInput: number): void{
    if(this.validarIngresosCorrectosPorExtraccion(indiceExtraccion, indiceInput)){

      let refExtraccion = this.extracciones[indiceExtraccion];
      let body: string = this.generarJSONExtracciones(refExtraccion.inputs);

      this._extraccionService.guardarExtraccion(refExtraccion.idSorteo, refExtraccion.idJurisdiccion, refExtraccion.idExtraccion, this._utilsService.getLS('USERID'), this._utilsService.getLS('USERID'), body).subscribe(
        res => {
          if(res.returnset.length>0){
            if(res.returnset[0].RCode == 1 && res.returnset[0].RTxt == 'OK'){
              refExtraccion.cambiosSinGuardar = false;
              this.obtenerDatosDeExtraccion();
            }
          }
          else{
            this._utilsService.openSnackBar("Ocurrió un error guardando las extracciones para la modalidad: "+ this.extracciones[indiceExtraccion].modalidad)
          }


        }

      )
    }

  }

  validarIngresosCorrectosPorExtraccion(indiceExtraccion: number, indiceInput:number): boolean{
    let input = this.extracciones[indiceExtraccion].inputs[indiceInput];

    if(!input.valor || input.valor.length < 2){
      input.valor = null;
      return false;
    }
    if((this.extracciones[indiceExtraccion].inputs.filter( elemento => { return elemento.valor != null } ).length) == this.extracciones[indiceExtraccion].cantidadIngresos){
        return true
      }
    else{
      return false;
    }
  }


  //Permite ingresar solo números
  validarInput(indExt: number, indInput: number,  event: Event): void {


    const input = event.target as HTMLInputElement;
    // Elimina todo lo que no sea número

    let limpio = input.value.replace(/[^0-9]/g, '').slice(0,this.extracciones[indExt].cantidadCifras);

    if(limpio == ''){
      this.extracciones[indExt].inputs[indInput].valor = null;
      this.extracciones[indExt].inputs[indInput].valido = true;
      this.extracciones[indExt].cambiosSinGuardar = true;
    }
    else{
      input.value = limpio;
      if((Number(input.value) < this.extracciones[indExt].valorMinimo || Number(input.value) > this.extracciones[indExt].valorMaximo) || (this.esRepetido(input.value, indExt, indInput) && input.value.length == 2) ){
        input.value = '';
        this.extracciones[indExt].inputs[indInput].valor = null;
        this.extracciones[indExt].inputs[indInput].valido = true;
        this.extracciones[indExt].cambiosSinGuardar = true;
      }
      else{
        this.extracciones[indExt].inputs[indInput].valor = input.value;
      }

    }


  }



  controlarFocus(event: KeyboardEvent, indExtraccion: number, indInput: number){

    const teclasPermitidas = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'];
    if(event.key >= '0' && event.key <= '9' || teclasPermitidas.includes(event.key)){
       let indiceGlobal = indExtraccion * this.extracciones[indExtraccion].inputs.length + indInput
       if(event.key == "Enter" || event.key == "Tab"){

       const inputActual = event.target as HTMLInputElement;

        if (inputActual.value.length < 2) {
          this.extracciones[indExtraccion].inputs[indInput].valor = null;
          this.extracciones[indExtraccion].inputs[indInput].valido = false;
          event.preventDefault();
          return;
        }
          event.preventDefault();
          event.stopPropagation();
          if(indInput == this.extracciones[indExtraccion].inputs.length - 1 && indExtraccion == this.extracciones.length-1){
            document.getElementById('boton-comparar')!.focus();
            // this.botonComparar?.nativeElement.focus();

            }
          else{
            this.campos.get(indiceGlobal + 1)?.nativeElement.focus();
            this.campos.get(indiceGlobal + 1)?.nativeElement.select();
          }
       }
    }
    else{
      event.preventDefault();
      return;
    }

  }

  //TODO: refactorizar en extracciones service
  generarJSONExtracciones(numerosExtraccion: Input[]): string{
    let numerosExtraccionOrdenado: Input[] = [...numerosExtraccion];
    numerosExtraccionOrdenado.sort((a, b) => Number(a.valor!) - Number(b.valor!));
    const mapaOrden = new Map<number, number>();
    numerosExtraccionOrdenado.forEach((n, i) => {
      // i empieza en 0, por eso sumo 1
      mapaOrden.set(Number(n.valor!), i + 1);
    });

    let extracciones: any[] = [];
    numerosExtraccion.forEach((numero, i) => {
      extracciones.push({
        id_extraccion: numero.id,
        numero: Number(numero.valor),
        orden: mapaOrden.get(Number(numero.valor!))
      });
    })
    let objetoExtraccion = {
      extracciones: extracciones
    }
    return JSON.stringify(objetoExtraccion);
  }

  navegar(ruta: string): void{
    this.router.navigate(['/'+ruta]);
  }

  obtenerSorteosDelDiaExistentes(idJuego: number):void{
    this.sorteoService.getSorteosDiaExistentes(this._utilsService.dateToString(new Date)!, 'N', 'EXISTENTES').subscribe(
      respuesta => {
        this.loading = false;
        let sorteoEncontrado: SorteoNavbar | undefined = respuesta.find( sorteo => sorteo.idjuego == idJuego);
        if(sorteoEncontrado) {
          this.sorteosDelDiaExistente = sorteoEncontrado;
          this.obtenerExtraccionManualAux();
        }
        else{

        }
      },
      error => {
        this.loading = false;
        // acá podés mostrar un mensaje al usuario, redirigir, etc.
      }
    )
  }

  async obtenerSorteosDelDiaExistentesAux(): Promise<void> {
    try {

      const respuesta = await firstValueFrom(
        this.sorteoService.getSorteosDiaExistentes(
          this._utilsService.dateToString(new Date())!,
          'N',
          'EXISTENTES'
        )
      );

      this.loadingSorteo = false;


      if (respuesta.length>0) {
        this.sorteosDelDiaExistente = respuesta[0];
        this.obtenerExtraccionManualAux();
      } else {
        this.loadingSorteo = true;
        setTimeout(() => {
          this.obtenerSorteosDelDiaExistentesAux();
        }, 5000);
      }

    } catch (error) {
      this.loading = true;
      console.error("Error en servicio", error);

    }
  }

//devuelve un array vacio si no hay cambios sin guardar
//deveulve un array con los indices de las modalidades que tengan cambios sin guardar
  mostrarCambiosSinGuardar(): number[]{
   return this.extracciones.reduce((indices: number[], extraccion, i) => {
    if (extraccion.cambiosSinGuardar) {
      indices.push(i);
    }
    return indices;
    }, []);
  }

  validarExtraccionesComparadas(){
     let llamadasAServicio = Array.from({ length: this.extracciones.length}, (_,i) =>
      this._extraccionService.ValidarExtraccionComparada(this.extracciones[i].idSorteo, Number(this.extracciones[i].idJurisdiccion), this.extracciones[i].idExtraccion, this._utilsService.getLS("USERID"))
    );

    forkJoin(llamadasAServicio).subscribe({
       next: (resultados) => {
        for(let i = 0;i<resultados.length;i++){
          if(resultados[i].length > 1){
            this.extracciones[i].inputs = resultados[i];
          }

        }

      }
    });
  }


  verificarTodasLasExtraccionesCompletas(): boolean {
    console.log(this.extracciones.every(extraccion =>
      extraccion.inputs.every(input => input.valor !== null && input.valor.trim() !== "")
    ));
    return this.extracciones.every(extraccion =>
      extraccion.inputs.every(input => input.valor !== null && input.valor.trim() !== "")
    );
  }

  esRepetido(valor: string, indExtraccion: number, indInput: number): boolean{
    let valorNumerico = Number(valor);
    return this.extracciones[indExtraccion].inputs.some(
    (input, index) =>
      index !== indInput && Number(input.valor) === valorNumerico
    );
  }

  focusPrimerInputVacio(): void {
    if (!this.campos || this.campos.length === 0) {
      return;
    }
    
    const inputsPlanos = this.extracciones.flatMap(e => e.inputs);
    const indice = inputsPlanos.findIndex(
      input => input.valor === null || input.valor === ''
    );

    if (indice >= 0) {
      const campo = this.campos.get(indice);
      campo?.nativeElement.focus();
      campo?.nativeElement.select();
    }
}

}


