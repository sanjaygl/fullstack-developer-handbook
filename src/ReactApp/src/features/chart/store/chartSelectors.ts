import { createSelector } from '@reduxjs/toolkit';
import type { ChartState } from './chartSlice';

interface ChartRootState {
  chart: ChartState;
}

export const selectChartData = (state: ChartRootState) => state.chart.data;
export const selectChartIsLoading = (state: ChartRootState) =>
  state.chart.isLoading;
export const selectChartError = (state: ChartRootState) => state.chart.error;

export const selectChartTotal = createSelector(selectChartData, (data) =>
  data.reduce((total, point) => total + point.count, 0),
);

// Shape chart data for the bar chart: short label (MM-DD) and numeric value.
export const selectChartBars = createSelector(selectChartData, (data) =>
  data.map((point) => ({ label: point.date.slice(5), value: point.count })),
);
