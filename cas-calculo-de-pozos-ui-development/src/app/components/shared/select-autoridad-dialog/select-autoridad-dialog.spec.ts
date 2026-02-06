import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectAutoridadDialogComponent } from './select-autoridad-dialog';

describe('SelectAutoridadDialogComponent', () => {
  let component: SelectAutoridadDialogComponent;
  let fixture: ComponentFixture<SelectAutoridadDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelectAutoridadDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelectAutoridadDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
