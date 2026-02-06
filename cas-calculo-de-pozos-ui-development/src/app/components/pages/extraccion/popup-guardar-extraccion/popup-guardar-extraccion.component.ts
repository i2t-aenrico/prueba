import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { ExtraccionService } from 'src/app/services/extraccion/extraccion.service';
import { UtilsService } from 'src/app/services/utils.service';
import { InputExtraccion } from 'src/app/interfaces/input-extraccion';

@Component({
  selector: 'app-popup-guardar-extraccion',
  templateUrl: './popup-guardar-extraccion.component.html',
  styleUrls: ['./popup-guardar-extraccion.component.css']
})
export class PopupGuardarExtraccionComponent implements OnInit {

  constructor(
    private dialogRef: MatDialogRef<PopupGuardarExtraccionComponent>,
    private extraccionService: ExtraccionService,
    private utilsService: UtilsService,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}
  

  ngOnInit(){
  }

  cerrar(respuesta: boolean){
    this.dialogRef.close(respuesta);
  }


  guardarExtracciones(): void{
    let arrayIndice = this.data.indicesExtraccionesAGuardar;
    let llamadasAServicio = Array.from({ length: this.data.extracciones.length}, (_,i) => {
     

      let body: string = this.generarJSONExtracciones(this.data.extracciones[i].inputs);

      return this.extraccionService.guardarExtraccion(this.data.extracciones[i].idSorteo, this.data.extracciones[i].idJurisdiccion, this.data.extracciones[i].idExtraccion, this.utilsService.getLS('USERID'), this.utilsService.getLS('USERID'), body)
    });


    forkJoin(llamadasAServicio).subscribe({
        next: (resultados) => {
        for(let i = 0;i<resultados.length;i++){
            console.log(resultados[i]);
          }
        this.dialogRef.close(true)
        },
        error: (err) => {
        console.error('Error al guardar extracciones', err);
  }
        
    }); 

   
  }

  //TODO: refactorizar en extracciones service
   generarJSONExtracciones(numerosExtraccion: InputExtraccion[]): string{
      let extracciones: any[] = [];
      numerosExtraccion.forEach(numero => {
        extracciones.push({
          id_extraccion: numero.id,
          numero: numero.valor,
          orden: numero.orden
        });
      })
      let objetoExtraccion = {
        extracciones: extracciones
      }
      return JSON.stringify(objetoExtraccion);
    }
}
