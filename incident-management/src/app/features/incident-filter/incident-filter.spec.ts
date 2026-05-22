import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IncidentFilter } from './incident-filter';

describe('IncidentFilter', () => {
  let component: IncidentFilter;
  let fixture: ComponentFixture<IncidentFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IncidentFilter]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IncidentFilter);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
