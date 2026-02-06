import { TestBed } from '@angular/core/testing';

import { EstimacionApuestasService } from './estimacion-apuestas.service';

describe('EstimacionApuestasService', () => {
  let service: EstimacionApuestasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EstimacionApuestasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
