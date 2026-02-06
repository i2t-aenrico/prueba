import { TestBed } from '@angular/core/testing';

import { SeleccionEscenarioService } from './seleccion-escenario.service';

describe('SeleccionEscenarioService', () => {
  let service: SeleccionEscenarioService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeleccionEscenarioService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
