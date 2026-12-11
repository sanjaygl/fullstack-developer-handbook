import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { chartActions } from '../../chart/store/chart.actions';
import { chartFeature } from '../../chart/store/chart.reducer';
import { selectChartTotal } from '../../chart/store/chart.selectors';
import { DashboardView } from '../components/dashboard-view/dashboard-view';

// Smart page: owns the chart-derived values and the refresh request. The view is presentational.
@Component({
  selector: 'app-dashboard-page',
  imports: [DashboardView],
  template: `
    <app-dashboard-view
      [chartTotal]="chartTotal()"
      [chartError]="chartError()"
      [isRefreshing]="isRefreshing()"
      (refresh)="onRefresh()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage {
  private readonly store = inject(Store);

  protected readonly chartTotal = this.store.selectSignal(selectChartTotal);
  protected readonly chartError = this.store.selectSignal(chartFeature.selectError);
  protected readonly isRefreshing = this.store.selectSignal(chartFeature.selectIsLoading);

  protected onRefresh(): void {
    this.store.dispatch(chartActions.loadData({ shouldFail: false }));
  }
}
