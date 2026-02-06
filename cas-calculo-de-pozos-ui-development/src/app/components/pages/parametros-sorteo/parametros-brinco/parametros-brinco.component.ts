import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ColumnaDatos, SorteoParametros } from 'src/app/interfaces/sorteo-parametros';

@Component({
  selector: 'app-parametros-brinco',
  templateUrl: './parametros-brinco.component.html',
  styleUrls: ['../parametros-style.css']
})
export class ParametrosBrincoComponent {

  loading: boolean = false;

  @Input() parametros!: SorteoParametros;
  @Input() modoEdicion: boolean = false;

  @Output() editar = new EventEmitter<void>();
  @Output() guardar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();

  constructor() { }

  public getMinimoAseguradoMonto(subCol: ColumnaDatos, nombreAsegurado: string): { monto: number } | null {
    const aseguradoEncontrado = subCol.minimosAsegurados.find(a => a.nombre.trim() === nombreAsegurado.trim());
    return aseguradoEncontrado ? { monto: aseguradoEncontrado.monto } : null;
  }

  public getPremioPorcentaje(subCol: ColumnaDatos, nombrePremio: string): number | null {
    const premioEncontrado = subCol.premios.find(p => p.nombre.trim() === nombrePremio.trim());
    return premioEncontrado ? premioEncontrado.porcentaje : null;
  }
}