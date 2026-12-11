import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideEffects } from '@ngrx/effects';
import { Store, provideState, provideStore } from '@ngrx/store';
import { take } from 'rxjs';
import { loadChartEffect } from './chart.effects';
import { chartActions } from './chart.actions';
import { chartFeature, initialChartState } from './chart.reducer';
import { selectChartBars, selectChartTotal } from './chart.selectors';

const SAMPLE = [
  { date: '2023-01-01', count: 3 },
  { date: '2023-01-02', count: 7 },
  { date: '2023-01-03', count: 5 },
];

describe('chart store', () => {
  let store: Store;
  let http: HttpTestingController;

  // Reads the current chart slice synchronously.
  const chart = () => {
    let value = initialChartState;
    store
      .select(chartFeature.selectChartState)
      .pipe(take(1))
      .subscribe((state) => (value = state));
    return value;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideState(chartFeature),
        provideEffects({ loadChartEffect }),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  describe('reducer', () => {
    it('marks the request as loading and clears the previous error', () => {
      const failed = chartFeature.reducer(
        initialChartState,
        chartActions.loadFailure({ error: 'boom' }),
      );
      const next = chartFeature.reducer(failed, chartActions.loadStart());
      expect(next.isLoading).toBe(true);
      expect(next.error).toBeNull();
    });

    it('stores the data and stops loading on success', () => {
      const loading = chartFeature.reducer(initialChartState, chartActions.loadStart());
      const next = chartFeature.reducer(loading, chartActions.loadSuccess({ data: SAMPLE }));
      expect(next.isLoading).toBe(false);
      expect(next.data).toEqual(SAMPLE);
    });

    it('records the error and stops loading on failure', () => {
      const loading = chartFeature.reducer(initialChartState, chartActions.loadStart());
      const next = chartFeature.reducer(loading, chartActions.loadFailure({ error: 'boom' }));
      expect(next.isLoading).toBe(false);
      expect(next.error).toBe('boom');
    });
  });

  describe('selectors', () => {
    it('sums the counts into the total', () => {
      expect(selectChartTotal({ chart: { ...initialChartState, data: SAMPLE } })).toBe(15);
    });

    it('shapes the bars with MM-DD labels', () => {
      expect(selectChartBars({ chart: { ...initialChartState, data: SAMPLE } })).toEqual([
        { label: '01-01', value: 3 },
        { label: '01-02', value: 7 },
        { label: '01-03', value: 5 },
      ]);
    });
  });

  describe('load effect', () => {
    it('loads the seed data after the mock delay', () => {
      store.dispatch(chartActions.loadData({ shouldFail: false }));
      expect(chart().isLoading).toBe(true);

      vi.advanceTimersByTime(800);
      http.expectOne('data/chart.json').flush(SAMPLE);

      expect(chart().isLoading).toBe(false);
      expect(chart().data).toEqual(SAMPLE);
      expect(chart().error).toBeNull();
    });

    it('fails on purpose when asked, without calling the server', () => {
      store.dispatch(chartActions.loadData({ shouldFail: true }));
      vi.advanceTimersByTime(800);

      expect(chart().isLoading).toBe(false);
      expect(chart().error).toBe('Failed to fetch chart data');
    });

    it('reports an HTTP error with its status', () => {
      store.dispatch(chartActions.loadData({ shouldFail: false }));
      vi.advanceTimersByTime(800);
      http.expectOne('data/chart.json').flush('nope', { status: 500, statusText: 'Server Error' });

      expect(chart().error).toBe('Failed to load chart data (500)');
    });

    it('rejects data that is not a list of chart points', () => {
      store.dispatch(chartActions.loadData({ shouldFail: false }));
      vi.advanceTimersByTime(800);
      http.expectOne('data/chart.json').flush([{ date: 'x', count: 'many' }]);

      expect(chart().error).toBe('Chart data has an invalid format.');
    });

    it('ignores a second request while one is running (duplicate-click guard)', () => {
      store.dispatch(chartActions.loadData({ shouldFail: false }));
      store.dispatch(chartActions.loadData({ shouldFail: false }));

      vi.advanceTimersByTime(800);
      // expectOne fails if two requests were sent.
      http.expectOne('data/chart.json').flush(SAMPLE);
      expect(chart().data).toEqual(SAMPLE);
    });

    it('allows a new load after the previous one finished', () => {
      store.dispatch(chartActions.loadData({ shouldFail: true }));
      vi.advanceTimersByTime(800);
      expect(chart().error).not.toBeNull();

      store.dispatch(chartActions.loadData({ shouldFail: false }));
      vi.advanceTimersByTime(800);
      http.expectOne('data/chart.json').flush(SAMPLE);
      expect(chart().error).toBeNull();
      expect(chart().data).toEqual(SAMPLE);
    });
  });
});
