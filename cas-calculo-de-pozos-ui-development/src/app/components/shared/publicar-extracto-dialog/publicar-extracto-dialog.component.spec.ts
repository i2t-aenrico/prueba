import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicarExtractoDialogComponent } from './publicar-extracto-dialog.component';

describe('PublicarExtractoDialogComponent', () => {
  let component: PublicarExtractoDialogComponent;
  let fixture: ComponentFixture<PublicarExtractoDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PublicarExtractoDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PublicarExtractoDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
