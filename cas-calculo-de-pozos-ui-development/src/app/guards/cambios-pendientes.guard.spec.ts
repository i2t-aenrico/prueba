import { TestBed } from '@angular/core/testing';

import { CambiosPendientesGuard } from './cambios-pendientes.guard';

describe('CambiosPendientesGuard', () => {
  let guard: CambiosPendientesGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(CambiosPendientesGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
