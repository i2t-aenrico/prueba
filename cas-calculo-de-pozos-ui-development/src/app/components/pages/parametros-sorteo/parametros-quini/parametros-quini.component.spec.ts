import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ParametrosQuiniComponent } from './parametros-quini.component';

describe('ParametrosQuiniComponent', () => {
  let component: ParametrosQuiniComponent;
  let fixture: ComponentFixture<ParametrosQuiniComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ParametrosQuiniComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ParametrosQuiniComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
