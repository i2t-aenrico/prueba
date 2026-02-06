import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParametrosSorteoComponent } from './parametros-sorteo.component';

describe('ParametrosSorteoComponent', () => {
  let component: ParametrosSorteoComponent;
  let fixture: ComponentFixture<ParametrosSorteoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ParametrosSorteoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParametrosSorteoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
