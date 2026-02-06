import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubirArchivoDialogComponent } from './subir-archivo-dialog.component';

describe('SubirArchivoDialogComponent', () => {
  let component: SubirArchivoDialogComponent;
  let fixture: ComponentFixture<SubirArchivoDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubirArchivoDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubirArchivoDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
