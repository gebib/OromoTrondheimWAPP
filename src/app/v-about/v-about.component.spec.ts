import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VAboutComponent } from './v-about.component';

describe('VAboutComponent', () => {
  let component: VAboutComponent;
  let fixture: ComponentFixture<VAboutComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VAboutComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VAboutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
