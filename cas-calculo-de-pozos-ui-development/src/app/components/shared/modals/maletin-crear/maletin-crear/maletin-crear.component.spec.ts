import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaletinCrearComponent } from './maletin-crear.component';

describe('MaletinCrearComponent', () => {
  let component: MaletinCrearComponent;
  let fixture: ComponentFixture<MaletinCrearComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MaletinCrearComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MaletinCrearComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
