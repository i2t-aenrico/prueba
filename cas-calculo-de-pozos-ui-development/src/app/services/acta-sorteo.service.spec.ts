import { TestBed } from '@angular/core/testing';

import { ActaSorteoService } from './acta-sorteo.service';

describe('ActaSorteoService', () => {
  let service: ActaSorteoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ActaSorteoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
