import { TestBed } from '@angular/core/testing';

import { JurisdiccionService } from './jurisdiccion.service';

describe('JurisdiccionService', () => {
  let service: JurisdiccionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(JurisdiccionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
