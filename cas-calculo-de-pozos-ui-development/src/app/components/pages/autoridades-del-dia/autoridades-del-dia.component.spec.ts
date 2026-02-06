import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoridadesDelDiaComponent } from './autoridades-del-dia.component';

describe('AutoridadesDelDiaComponent', () => {
  let component: AutoridadesDelDiaComponent;
  let fixture: ComponentFixture<AutoridadesDelDiaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoridadesDelDiaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutoridadesDelDiaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
