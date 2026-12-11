import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { ChartCard } from '../components/chart-card/chart-card';
import { chartActions } from '../store/chart.actions';
import { chartFeature } from '../store/chart.reducer';
import { selectChartBars, selectChartTotal } from '../store/chart.selectors';

// Smart page: reads the chart state through selectors and dispatches requests. It passes plain inputs down.
@Component({
  selector: 'app-chart-page',
  imports: [ChartCard],
  template: `
    <app-chart-card
      title="Chart"
      [isLoading]="isLoading()"
      [total]="total()"
      [bars]="bars()"
      [error]="error()"
      (loadRequested)="onLoad($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartPage {
  private readonly store = inject(Store);

  protected readonly isLoading = this.store.selectSignal(chartFeature.selectIsLoading);
  protected readonly error = this.store.selectSignal(chartFeature.selectError);
  protected readonly total = this.store.selectSignal(selectChartTotal);
  protected readonly bars = this.store.selectSignal(selectChartBars);

  protected onLoad(shouldFail: boolean): void {
    this.store.dispatch(chartActions.loadData({ shouldFail }));
  }
}
