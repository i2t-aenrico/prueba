import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeleccionEscenarioComponent } from './seleccion-escenario.component';

describe('SeleccionEscenarioComponent', () => {
  let component: SeleccionEscenarioComponent;
  let fixture: ComponentFixture<SeleccionEscenarioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SeleccionEscenarioComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeleccionEscenarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
