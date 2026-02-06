import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SorteoModificarComponent } from './sorteo-modificar.component';

describe('SorteoModificarComponent', () => {
  let component: SorteoModificarComponent;
  let fixture: ComponentFixture<SorteoModificarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SorteoModificarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SorteoModificarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
