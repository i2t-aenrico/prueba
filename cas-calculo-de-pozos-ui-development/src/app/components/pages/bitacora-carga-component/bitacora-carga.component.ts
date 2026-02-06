import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Sorteo } from 'src/app/interfaces/sorteo';
import { ExtraccionService, ExtraccionSorteoDetalle } from 'src/app/services/extraccion/extraccion.service';
import { BitacoraServiceService, SorteoModoS, BitacoraDatos } from 'src/app/services/bitacora/bitacora.service';
import { UtilsService } from 'src/app/services/utils.service';
import { SorteoStateService } from 'src/app/services/sorteo/sorteo-state.service';
import { 
  SelectorSorteoDialogComponent, 
  SelectorSorteoDialogData,
  SelectorSorteoDialogResult 
} from 'src/app/components/shared/modals/selector-sorteo-dialog/selector-sorteo-dialog.component';
import { SorteoNavbar } from 'src/app/interfaces/sorteo-navbar';
import { SubirArchivoDialogComponent } from '../../shared/modals/subir-archivo-dialog/subir-archivo-dialog.component';

interface Incidencia {
  id: number;
  tipo: string;
  causa: string;
  solucion: string;
  pendiente: boolean;
  timestamp: string;
}

interface LogEvento {
  usuario: string;
  accion: string;
  timestamp: string;
}

interface Modalidad {
  icono: string;
  nombre: string;
  numeros: string[];
}

interface Pozo {
  icono: string;
  nombre: string;
  monto: number;
  ganadores: number;
  premioUnitario: number;
}

interface ReporteElement {
  id: string;
  titulo: string;
  descripcion: string;
}

interface Documento {
  carpeta: string,
  description: string,
  document_name: string,
  extension: string,
  id_tipodocumento: string,
  name: string,
  prefijo_doc: string,
  url: string
}

@Component({
  selector: 'app-bitacora-carga',
  templateUrl: './bitacora-carga.component.html',
  styleUrls: ['./bitacora-carga.component.css']
})
export class BitacoraCargaComponent implements OnInit {

  loading: boolean = false;
  mensaje: string = 'Cargando datos del sorteo...';
  sorteoSeleccionadoDialog: SorteoNavbar | null = null;
  modoConsulta: boolean = false;
  tiposDocumentos: Documento[] = [];

  // Datos del sorteo
  sorteo = {
    numero: 3201,
    categoria: 'Quini 6',
    fecha: '03/11/2025',
    estado: 'Finalizado',
    apuestas: 1850344,
    ganadoresTotal: 25302
  };

  // Próximo sorteo
  proximoSorteo = {
    numero: 3202,
    fecha: '06/11/2025',
    pozoEstimado: 52000000
  };

  // Modalidades con números sorteados
  modalidades: Modalidad[] = [
    { icono: '1°', nombre: 'Tradicional Primera', numeros: ['05', '12', '23', '31', '38', '44'] },
    { icono: '2°', nombre: 'Tradicional Segunda', numeros: ['08', '15', '27', '33', '40', '45'] },
    { icono: '🔄', nombre: 'La Revancha', numeros: ['03', '11', '19', '28', '36', '42'] },
    { icono: '⭐', nombre: 'Siempre Sale', numeros: ['07', '14', '22', '29', '35', '41'] }
  ];

  // Pozos
  pozos: Pozo[] = [
    { icono: '🏆', nombre: 'TRADICIONAL EL PRIMERO', monto: 45000000, ganadores: 2, premioUnitario: 22500000 },
    { icono: '🥈', nombre: 'TRADICIONAL LA SEGUNDA', monto: 8500000, ganadores: 15, premioUnitario: 566666 },
    { icono: '🥉', nombre: 'LA REVANCHA', monto: 2850000, ganadores: 285, premioUnitario: 10000 },
    { icono: '🎁', nombre: 'SIEMPRE SALE', monto: 5000000, ganadores: 25000, premioUnitario: 200 }
  ];

  // Incidencias
  incidencias: Incidencia[] = [];
  incidenciaForm!: FormGroup;

  //Documentacion y reportes
  dataSourceReportes = new MatTableDataSource<ReporteElement>([]);
  
  displayedColumnsReportes: string[] = ['info', 'descripcion' ,'acciones'];

  // Logs
  dataSourceLogs = new MatTableDataSource<LogEvento>();
  displayedColumnsLogs: string[] = ['usuario', 'accion', 'timestamp'];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private dialog: MatDialog,
    private _extraccionService: ExtraccionService,
    private _bitacoraService: BitacoraServiceService,
    private _utilsService: UtilsService,
    private _sorteoStateService: SorteoStateService 
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.abrirSelectorSorteo();
  }

  abrirSelectorSorteo(): void {
    const dialogRef = this.dialog.open(SelectorSorteoDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'selector-sorteo-dialog',
      disableClose: true,
      autoFocus: true,
      data: {
        sorteos: [],
        sorteoSeleccionadoId: undefined
      } as SelectorSorteoDialogData
    });

    dialogRef.afterClosed().subscribe((result: SelectorSorteoDialogResult | undefined) => {
      if (result) {
        this.sorteoSeleccionadoDialog = result.sorteo;
        this.modoConsulta = result.accion === 'consulta';
        
        // Cargar datos del sorteo seleccionado
        this.cargarDatos();
        this.cargarTiposDocumentos();
        this.cargarDocumentos();
      } else {
        // Si cancela, volver al menú
        this.router.navigate(['/menu']);
      }
    });
  }

  private initForm(): void {
    this.incidenciaForm = this.fb.group({
      tipo: ['', Validators.required],
      causa: ['', Validators.required],
      solucion: ['', Validators.required],
      pendiente: ['no', Validators.required]
    });
  }

  private cargarDatos(): void {
    this.obtenerDatos();
  }

  private cargarLogs(): void {
    const logs: LogEvento[] = [
      { usuario: 'operador_sala', accion: 'Inicia Sorteo Nro: 3201', timestamp: '21:00:05' },
      { usuario: 'sistema_bgaming', accion: 'Recibe archivo: apuestas_quini_3201.dat', timestamp: '21:01:10' },
      { usuario: 'operador_sala', accion: 'Carga "Próximo Pozo"', timestamp: '21:02:45' },
      { usuario: 'sistema_sorteador', accion: 'Genera Acta y Extracto', timestamp: '21:25:01' },
      { usuario: 'escribano_oficial', accion: 'Firma digital del acta', timestamp: '21:26:15' },
      { usuario: 'sistema_sorteador', accion: 'Envío de resultados a entes de control', timestamp: '21:27:30' }
    ];
    this.dataSourceLogs.data = logs;
  }

  agregarIncidencia(): void {
    if (this.incidenciaForm.valid) {
      const formValue = this.incidenciaForm.value;
      const incidencia: Incidencia = {
        id: Date.now(),
        tipo: formValue.tipo,
        causa: formValue.causa,
        solucion: formValue.solucion,
        pendiente: formValue.pendiente === 'si',
        timestamp: new Date().toLocaleString('es-AR')
      };
      
      this.incidencias.push(incidencia);
      this.incidenciaForm.reset({ pendiente: 'no' });
      
      this._utilsService.openSnackBar('Incidencia agregada correctamente.');
    }
  }

  eliminarIncidencia(incidencia: Incidencia): void {
    const index = this.incidencias.findIndex(i => i.id === incidencia.id);
    if (index > -1) {
      this.incidencias.splice(index, 1);
    }
  }

  formatTipo(tipo: string): string {
    const tipos: { [key: string]: string } = {
      'tecnico': 'Técnico: Bolillero',
      'tecnico_otro': 'Técnico: Otro',
      'operativo': 'Operativo: Demora',
      'operativo_otro': 'Operativo: Otro',
      'sistema': 'Sistema'
    };
    return tipos[tipo] || tipo;
  }

  descargarReporte(tipo: string): void {
    const reportes: { [key: string]: string } = {
      'acta': 'Acta del Sorteo.pdf',
      'extracto': 'Extracto Oficial.pdf',
      'pozos': 'Reporte de Pozos y Premios.pdf',
      'asistencia': 'Asistencia.pdf'
    };
    
    const filename = reportes[tipo];
    console.log(`Descargando reporte: ${filename}`);
    // Aquí iría la lógica real de descarga
  }

  guardarBitacora(): void {
    const bitacora = {
      sorteo: this.sorteo.numero,
      incidencias: this.incidencias,
      timestamp: new Date().toISOString()
    };
    
    console.log('Guardando bitácora...', bitacora);
    // Aquí iría la lógica real de guardado
  }

  obtenerDatos(){
      const sorteo = this.sorteoSeleccionadoDialog;
      if (!sorteo) {
        console.error('No hay sorteo seleccionado');
        return;
      }

      const body = {
        Par_Producto: sorteo.idjuego,
        Par_Sorteo: sorteo.nrosorteo,
        Par_Modo: 'S'
      }

      this.loading = true;
      this.obtenerDatosSorteo(JSON.stringify(body));
      this.obtenerNumerosBolillas(sorteo.id);
  }

  obtenerDatosSorteo(body:string){
    this._bitacoraService.obtenerDatosSorteoMapeados(body)
      .subscribe((res: BitacoraDatos) => {
        if (res) {
          this.sorteo = res.sorteo;
          this.proximoSorteo = res.proximoSorteo;
        }
        
        this.cargarLogs();
        this.loading = false;
      }, (error) => {
        this._utilsService.openSnackBar("Error al obtener datos.");
        console.error('Error al obtener datos:', error);
        this.loading = false;
        this.cargarLogs();
      });
  }

  obtenerNumerosBolillas(idSorteo: string){
    this._extraccionService.getExtractoImpreso(idSorteo)
    .subscribe((res: any) => {  
      this.proximoSorteo.pozoEstimado = res[0].pozo_est_pro;
    });
  }

  cargarTiposDocumentos(): void {
    const nombreUsuario = sessionStorage.getItem('USERNICK');
    const body = {
      idSorteo: this.sorteoSeleccionadoDialog ? this.sorteoSeleccionadoDialog.id : null,
      nameUsuario: nombreUsuario,
      idFuncion: "bc4a070b-8583-9bc7-d2fc-69494331fce3"
    };

    this._bitacoraService.obtenerTiposDocumentos(JSON.stringify(body)).subscribe({
      next: (docs: Documento[]) => {
        this.tiposDocumentos = docs || [];
      },
      error: (err) => {
        this._utilsService.openSnackBar("Error al cargar tipos de documentos.");
        console.error('Error al cargar tipos de documentos:', err);
        this.tiposDocumentos = [];
        this.dataSourceReportes.data = [];
      }
    });
  }

  cargarDocumentos(){
    const body = {
      idSorteo: this.sorteoSeleccionadoDialog?.id || null
    }

    this._bitacoraService.obtenerDocumentos(JSON.stringify(body)).subscribe({
      next: (docs: any[]) => {
        const reportesMapeados: ReporteElement[] = docs.map(doc => {
          return {
            id: doc.id_tipodocumento,
            titulo: doc.document_name,         
            descripcion: doc.description || 'Sin descripción disponible'
          };
        });

        this.dataSourceReportes.data = reportesMapeados;
      }
    });
  }

  abrirModalSubirDocumento(): void {
    const dialogRef = this.dialog.open(SubirArchivoDialogComponent, {
      width: '500px',
      disableClose: false,
      panelClass: 'custom-modal-container',
      data: { tipos: this.tiposDocumentos }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && result.file) {
        this.ejecutarSubidaArchivo(result);
      }
    });
  }

  private ejecutarSubidaArchivo(result: any): void {
    const idUsuario = sessionStorage.getItem('USERID');
    const tipoId = result.tipo?.id_tipodocumento || result.tipo?.id;
    const body = {
      idSorteo: this.sorteoSeleccionadoDialog?.id || null,
      idUsuario: idUsuario,
      idTipoDocumento: tipoId,
    };

    this._bitacoraService.subirDocumentos(JSON.stringify(body)).subscribe({
      next: (res: any) => {
        this._utilsService.openSnackBar('Documento subido con éxito.');
      },
      error: (err: any) => {
        console.error('Error subiendo documento:', err);
        this._utilsService.openSnackBar('No se pudo subir el documento.');
      }
    });
  }

}
