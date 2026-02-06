import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';

import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { BitacoraCargaComponent } from './bitacora-carga.component';

describe('BitacoraCargaComponent', () => {
  let component: BitacoraCargaComponent;
  let fixture: ComponentFixture<BitacoraCargaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BitacoraCargaComponent],
      imports: [
        ReactiveFormsModule,
        NoopAnimationsModule,
        RouterTestingModule,
        MatExpansionModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatRadioModule,
        MatButtonModule,
        MatIconModule,
        MatTableModule,
        MatProgressSpinnerModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BitacoraCargaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.incidenciaForm).toBeDefined();
    expect(component.incidenciaForm.get('pendiente')?.value).toBe('no');
  });

  it('should add incidencia when form is valid', () => {
    component.incidenciaForm.patchValue({
      tipo: 'tecnico',
      causa: 'Test causa',
      solucion: 'Test solucion',
      pendiente: 'no'
    });

    component.agregarIncidencia();

    expect(component.incidencias.length).toBe(1);
    expect(component.incidencias[0].tipo).toBe('tecnico');
  });

  it('should delete incidencia', () => {
    const incidencia = {
      id: 1,
      tipo: 'tecnico',
      causa: 'Test',
      solucion: 'Test',
      pendiente: false,
      timestamp: new Date().toLocaleString()
    };
    component.incidencias.push(incidencia);

    component.eliminarIncidencia(incidencia);

    expect(component.incidencias.length).toBe(0);
  });

  it('should format tipo correctly', () => {
    expect(component.formatTipo('tecnico')).toBe('Técnico: Bolillero');
    expect(component.formatTipo('sistema')).toBe('Sistema');
  });
});
