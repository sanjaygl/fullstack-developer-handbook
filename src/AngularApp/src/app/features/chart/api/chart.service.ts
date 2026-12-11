import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, delay, map, of, switchMap, throwError } from 'rxjs';
import type { ChartPoint } from '../model/chart.model';

// Mock data adapter for the chart. Replace the HTTP call with a real endpoint when a backend exists.
const DATA_URL = 'data/chart.json';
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

@Injectable({ providedIn: 'root' })
export class ChartService {
  private readonly http = inject(HttpClient);

  // Waits 800 ms like the React mock, then either fails on purpose or loads and validates the JSON.
  load(shouldFail: boolean): Observable<ChartPoint[]> {
    return of(undefined).pipe(
      delay(MOCK_DELAY_MS),
      switchMap(() => {
        if (shouldFail) {
          return throwError(() => new Error('Failed to fetch chart data'));
        }
        return this.http.get<unknown>(DATA_URL).pipe(
          catchError((error: HttpErrorResponse) =>
            throwError(() => new Error(`Failed to load chart data (${error.status})`)),
          ),
          map((data) => {
            if (!isChartPointArray(data)) {
              throw new Error('Chart data has an invalid format.');
            }
            return data;
          }),
        );
      }),
    );
  }
}
