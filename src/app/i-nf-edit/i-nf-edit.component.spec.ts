import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { INfEditComponent } from './i-nf-edit.component';

describe('INfEditComponent', () => {
  let component: INfEditComponent;
  let fixture: ComponentFixture<INfEditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ INfEditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(INfEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
