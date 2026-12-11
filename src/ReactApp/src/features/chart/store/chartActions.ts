import { createAction } from '@reduxjs/toolkit';
import type { ChartPoint } from '../model/chartTypes';

// The request action is handled by chartService middleware. The remaining
// actions report the request lifecycle to chartSlice.
export const loadChartData = createAction<boolean>('chart/loadChartData');
export const loadChartStart = createAction('chart/loadChartStart');
export const loadChartSuccess = createAction<ChartPoint[]>(
  'chart/loadChartSuccess',
);
export const loadChartFailure = createAction<string>('chart/loadChartFailure');
