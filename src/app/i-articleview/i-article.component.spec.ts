import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IArticleComponent } from './i-article.component';

describe('IArticleComponent', () => {
  let component: IArticleComponent;
  let fixture: ComponentFixture<IArticleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IArticleComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IArticleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
