import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartCard } from './chart-card';

describe('ChartCard', () => {
  let fixture: ComponentFixture<ChartCard>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const buttons = () => Array.from(el().querySelectorAll<HTMLButtonElement>('button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ChartCard] }).compileComponents();
    fixture = TestBed.createComponent(ChartCard);
    fixture.componentRef.setInput('title', 'Chart');
    fixture.componentRef.setInput('isLoading', false);
    fixture.componentRef.setInput('total', 15);
    fixture.componentRef.setInput('bars', [{ label: '01-01', value: 3 }]);
    fixture.detectChanges();
  });

  it('shows the total when not loading', () => {
    expect(el().querySelector('.chart-status')?.textContent?.trim()).toBe('Total: 15');
  });

  it('shows Loading and disables both buttons while loading', () => {
    fixture.componentRef.setInput('isLoading', true);
    fixture.detectChanges();
    expect(el().querySelector('.chart-status')?.textContent?.trim()).toBe('Loading...');
    expect(buttons().every((button) => button.disabled)).toBe(true);
  });

  it('shows the error message when there is one', () => {
    fixture.componentRef.setInput('error', 'Failed to fetch chart data');
    fixture.detectChanges();
    const alert = el().querySelector('[role="alert"]');
    expect(alert?.textContent?.trim()).toBe('Error: Failed to fetch chart data');
  });

  it('emits false from "Load data" and true from "Load with error"', () => {
    const emitted: boolean[] = [];
    fixture.componentInstance.loadRequested.subscribe((value) => emitted.push(value));

    buttons()[0].click();
    buttons()[1].click();
    expect(emitted).toEqual([false, true]);
  });
});
