import { createSelector } from '@ngrx/store';
import { chartFeature } from './chart.reducer';

// Derived values for the chart and dashboard. Selectors keep components from knowing the state shape.
export const selectChartTotal = createSelector(chartFeature.selectData, (data) =>
  data.reduce((total, point) => total + point.count, 0),
);

// Short label (MM-DD) and numeric value for the bar chart.
export const selectChartBars = createSelector(chartFeature.selectData, (data) =>
  data.map((point) => ({ label: point.date.slice(5), value: point.count })),
);
