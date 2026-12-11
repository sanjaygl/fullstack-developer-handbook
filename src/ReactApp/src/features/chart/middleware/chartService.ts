import type { Middleware } from '@reduxjs/toolkit';
import type { ChartPoint } from '../model/chartTypes';
import {
  loadChartData,
  loadChartStart,
  loadChartSuccess,
  loadChartFailure,
} from '../store/chartActions';

const DATA_URL = `${import.meta.env.BASE_URL}data/chart.json`;
const MOCK_DELAY_MS = 800;

const isChartPointArray = (value: unknown): value is ChartPoint[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      'date' in item &&
      typeof item.date === 'string' &&
      'count' in item &&
      typeof item.count === 'number' &&
      Number.isFinite(item.count),
  );

const errorMessage = (error: unknown): string =>
  error instanceof Error
    ? error.message
    : 'An unexpected chart error occurred.';

const fetchChartData = async (shouldFail = false): Promise<ChartPoint[]> => {
  await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
  if (shouldFail) throw new Error('Failed to fetch chart data');

  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Failed to load chart data (${response.status})`);
  }

  const data: unknown = await response.json();
  if (!isChartPointArray(data)) {
    throw new Error('Chart data has an invalid format.');
  }
  return data;
};

// The middleware owns request orchestration; reducers own state transitions.
const chartService: Middleware = (store) => (next) => (action) => {
  if (!loadChartData.match(action)) return next(action);

  // Keep the original action flowing through Redux while suppressing duplicate work.
  const result = next(action);
  if (store.getState().chart.isLoading) return result;

  store.dispatch(loadChartStart());
  void fetchChartData(action.payload).then(
    (data) => store.dispatch(loadChartSuccess(data)),
    (error: unknown) => store.dispatch(loadChartFailure(errorMessage(error))),
  );

  return result;
};

export default chartService;
