import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoDataState } from './no-data-state';

describe('NoDataState', () => {
  let component: NoDataState;
  let fixture: ComponentFixture<NoDataState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NoDataState]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NoDataState);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
