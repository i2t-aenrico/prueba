import { TestBed } from '@angular/core/testing';

import { PublicacionExtractoService } from './publicacion-extracto.service';

describe('PublicacionExtractoService', () => {
  let service: PublicacionExtractoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PublicacionExtractoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
