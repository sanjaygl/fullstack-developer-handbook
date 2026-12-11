import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, concat, exhaustMap, map, of } from 'rxjs';
import { ChartService } from '../api/chart.service';
import { chartActions } from './chart.actions';

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'An unexpected chart error occurred.';

// Effects are the NgRx equivalent of the React chartService middleware: they do the side effects.
// exhaustMap ignores a new request while one is running, which is the duplicate-click guard.
export const loadChartEffect = createEffect(
  (actions$ = inject(Actions), chartService = inject(ChartService)) =>
    actions$.pipe(
      ofType(chartActions.loadData),
      exhaustMap(({ shouldFail }) =>
        concat(
          of(chartActions.loadStart()),
          chartService.load(shouldFail).pipe(
            map((data) => chartActions.loadSuccess({ data })),
            catchError((error: unknown) =>
              of(chartActions.loadFailure({ error: errorMessage(error) })),
            ),
          ),
        ),
      ),
    ),
  { functional: true },
);
