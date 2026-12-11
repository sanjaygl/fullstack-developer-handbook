import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardView } from './dashboard-view';

describe('DashboardView', () => {
  let fixture: ComponentFixture<DashboardView>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const refreshButton = () => el().querySelector<HTMLButtonElement>('button.dashboard-refresh');

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DashboardView] }).compileComponents();
    fixture = TestBed.createComponent(DashboardView);
    fixture.componentRef.setInput('chartTotal', 15);
    fixture.componentRef.setInput('isRefreshing', false);
    fixture.detectChanges();
  });

  it('shows the chart total in the chart card', () => {
    expect(el().textContent).toContain('Total: 15');
  });

  it('emits refresh when the button is clicked', () => {
    let count = 0;
    fixture.componentInstance.refresh.subscribe(() => count++);
    refreshButton()?.click();
    expect(count).toBe(1);
  });

  it('disables refresh and shows Refreshing while a refresh is running', () => {
    fixture.componentRef.setInput('isRefreshing', true);
    fixture.detectChanges();
    expect(refreshButton()?.disabled).toBe(true);
    expect(refreshButton()?.textContent?.trim()).toBe('Refreshing...');
  });

  it('shows the refresh error when there is one', () => {
    fixture.componentRef.setInput('chartError', 'Failed to fetch chart data');
    fixture.detectChanges();
    expect(el().querySelector('[role="alert"]')?.textContent?.trim()).toBe(
      'Chart refresh failed: Failed to fetch chart data',
    );
  });
});
