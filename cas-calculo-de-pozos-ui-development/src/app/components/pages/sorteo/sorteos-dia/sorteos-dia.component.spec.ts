import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SorteosDiaComponent } from './sorteos-dia.component';

describe('SorteosDiaComponent', () => {
  let component: SorteosDiaComponent;
  let fixture: ComponentFixture<SorteosDiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SorteosDiaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SorteosDiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
