import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParametrosBrincoComponent } from './parametros-brinco.component';

describe('ParametrosBrincoComponent', () => {
  let component: ParametrosBrincoComponent;
  let fixture: ComponentFixture<ParametrosBrincoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ParametrosBrincoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParametrosBrincoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
