import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActaSorteoComponent } from './acta-sorteo.component';

describe('ActaSorteoComponent', () => {
  let component: ActaSorteoComponent;
  let fixture: ComponentFixture<ActaSorteoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActaSorteoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActaSorteoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
