import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComponentRef } from '@angular/core';
import { BarChart, BarChartItem } from './bar-chart';

describe('BarChart', () => {
  let fixture: ComponentFixture<BarChart>;
  let ref: ComponentRef<BarChart>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  const setData = (data: BarChartItem[], title?: string) => {
    ref.setInput('data', data);
    if (title !== undefined) ref.setInput('title', title);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BarChart] }).compileComponents();
    fixture = TestBed.createComponent(BarChart);
    ref = fixture.componentRef;
  });

  it('says there is no data when the list is empty', () => {
    setData([]);
    expect(el().querySelector('p.bar-chart-empty')?.textContent?.trim()).toBe('No data to chart.');
    expect(el().querySelector('svg')).toBeNull();
  });

  it('shows an alert when a value is not a finite number', () => {
    setData([{ label: 'Mon', value: Number.NaN }]);
    const alert = el().querySelector('[role="alert"]');
    expect(alert?.textContent?.trim()).toBe('Chart values must be finite numbers.');
    expect(el().querySelector('svg')).toBeNull();
  });

  it('draws one bar per item', () => {
    setData([
      { label: 'Mon', value: 4 },
      { label: 'Tue', value: 9 },
      { label: 'Wed', value: 6 },
    ]);
    expect(el().querySelectorAll('rect.bar-chart-bar').length).toBe(3);
  });

  it('draws bars correctly when values are below zero', () => {
    setData([
      { label: 'A', value: -5 },
      { label: 'B', value: 5 },
    ]);
    const heights = Array.from(el().querySelectorAll('rect.bar-chart-bar')).map((rect) =>
      Number(rect.getAttribute('height')),
    );
    expect(heights.every((height) => Number.isFinite(height) && height > 0)).toBe(true);
    expect(el().querySelectorAll('rect.bar-chart-bar').length).toBe(2);
  });

  it('lists exact values for screen readers', () => {
    setData([
      { label: 'Mon', value: 4 },
      { label: 'Tue', value: 9 },
    ]);
    const items = Array.from(el().querySelectorAll('ul.bar-chart-sr-only li')).map((li) =>
      li.textContent?.trim(),
    );
    expect(items).toEqual(['Mon: 4', 'Tue: 9']);
  });

  it('uses the title as the figure caption and the chart label', () => {
    setData([{ label: 'Mon', value: 4 }], 'Daily count');
    expect(el().querySelector('figcaption')?.textContent?.trim()).toBe('Daily count');
    expect(el().querySelector('svg')?.getAttribute('aria-label')).toBe('Daily count');
  });

  it('labels every bar when there are few enough, and thins labels for long series', () => {
    setData([
      { label: 'A', value: 1 },
      { label: 'B', value: 2 },
    ]);
    expect(el().querySelectorAll('text.bar-chart-label').length).toBe(2);

    const many = Array.from({ length: 24 }, (_, i) => ({ label: `D${i}`, value: i }));
    setData(many);
    const shown = el().querySelectorAll('text.bar-chart-label').length;
    expect(shown).toBeLessThan(24);
    expect(shown).toBeGreaterThan(0);
  });
});
