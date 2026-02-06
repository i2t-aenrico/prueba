import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimacionApuestasComponent } from './estimacion-apuestas.component';

describe('EstimacionApuestasComponent', () => {
  let component: EstimacionApuestasComponent;
  let fixture: ComponentFixture<EstimacionApuestasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EstimacionApuestasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EstimacionApuestasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
