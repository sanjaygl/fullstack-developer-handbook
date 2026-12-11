import { createActionGroup, emptyProps, props } from '@ngrx/store';
import type { ChartPoint } from '../model/chart.model';

// "Load Data" is the request. The effect answers it with Load Start, then Load Success or Load Failure.
// createActionGroup builds the action creators and their types from these names (RTK-style).
export const chartActions = createActionGroup({
  source: 'Chart',
  events: {
    'Load Data': props<{ shouldFail: boolean }>(),
    'Load Start': emptyProps(),
    'Load Success': props<{ data: ChartPoint[] }>(),
    'Load Failure': props<{ error: string }>(),
  },
});
