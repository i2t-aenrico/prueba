import { TestBed } from '@angular/core/testing';

import { SorteoStateService } from './sorteo-state.service';

describe('SorteoStateService', () => {
  let service: SorteoStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SorteoStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
