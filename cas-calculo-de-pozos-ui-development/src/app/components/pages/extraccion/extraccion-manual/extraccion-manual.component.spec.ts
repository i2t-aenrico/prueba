import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraccionManualComponent } from './extraccion-manual.component';

describe('ExtraccionManualComponent', () => {
  let component: ExtraccionManualComponent;
  let fixture: ComponentFixture<ExtraccionManualComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExtraccionManualComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExtraccionManualComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
