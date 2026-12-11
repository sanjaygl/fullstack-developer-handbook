import { createFeature, createReducer, on } from '@ngrx/store';
import type { ChartPoint } from '../model/chart.model';
import { chartActions } from './chart.actions';

export interface ChartState {
  isLoading: boolean;
  error: string | null;
  data: ChartPoint[];
}

export const initialChartState: ChartState = {
  isLoading: false,
  error: null,
  data: [],
};

// Reducers stay pure: they only record what happened. Fetching is the effect's job.
// createFeature adds selectors named after each key (selectIsLoading, selectError, selectData).
export const chartFeature = createFeature({
  name: 'chart',
  reducer: createReducer(
    initialChartState,
    on(chartActions.loadStart, (state) => ({ ...state, isLoading: true, error: null })),
    on(chartActions.loadSuccess, (state, { data }) => ({ ...state, isLoading: false, data })),
    on(chartActions.loadFailure, (state, { error }) => ({ ...state, isLoading: false, error })),
  ),
});
