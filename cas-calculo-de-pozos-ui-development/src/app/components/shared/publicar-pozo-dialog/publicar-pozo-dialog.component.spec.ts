import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PublicarPozoDialogComponent } from './publicar-pozo-dialog.component';

describe('PublicarPozoDialogComponent', () => {
  let component: PublicarPozoDialogComponent;
  let fixture: ComponentFixture<PublicarPozoDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PublicarPozoDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PublicarPozoDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
