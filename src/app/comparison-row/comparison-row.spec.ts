import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComparisonRow } from './comparison-row';

describe('ComparisonRow', () => {
  let component: ComparisonRow;
  let fixture: ComponentFixture<ComparisonRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComparisonRow],
    }).compileComponents();

    fixture = TestBed.createComponent(ComparisonRow);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
