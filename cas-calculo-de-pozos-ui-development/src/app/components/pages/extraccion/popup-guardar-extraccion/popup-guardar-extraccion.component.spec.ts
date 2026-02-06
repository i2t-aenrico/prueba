import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupGuardarExtraccionComponent } from './popup-guardar-extraccion.component';

describe('PopupGuardarExtraccionComponent', () => {
  let component: PopupGuardarExtraccionComponent;
  let fixture: ComponentFixture<PopupGuardarExtraccionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupGuardarExtraccionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopupGuardarExtraccionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
