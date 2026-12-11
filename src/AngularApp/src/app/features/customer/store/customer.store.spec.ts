import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Store, provideStore } from '@ngrx/store';
import { take } from 'rxjs';
import { provideCustomerFeature } from '../customer.providers';
import * as actions from './customer.actions';
import {
  selectCustomerPanelError,
  selectCustomerState,
  selectCustomers,
} from './customer.selectors';
import type { CustomerState } from './customer.reducer';

// Each test gets its own copy of the seed data. The service edits its list in place.
const seed = () => [
  { id: 1, name: 'Asha', email: 'asha@example.com', city: 'Pune', segment: 'Gold' },
  { id: 2, name: 'Ben', email: 'ben@example.com', city: 'Leeds', segment: 'Silver' },
];

// Integration: the real store, reducer, effects and service. Only HTTP is mocked, and the
// mock delay runs on fake timers.
describe('customer store (integration)', () => {
  let store: Store;
  let http: HttpTestingController;

  const state = (): CustomerState => {
    let value!: CustomerState;
    store
      .select(selectCustomerState)
      .pipe(take(1))
      .subscribe((s) => (value = s));
    return value;
  };

  // Selectors from createSelector take the root state as `object`.
  const select = <T>(selector: (state: object) => T): T => {
    let value!: T;
    store
      .select(selector)
      .pipe(take(1))
      .subscribe((v) => (value = v));
    return value;
  };

  const loadSeed = () => {
    store.dispatch(actions.loadCustomers());
    http.expectOne('data/customers.json').flush(seed());
    vi.advanceTimersByTime(300);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideCustomerFeature(),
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

  it('loads the customers once and stores them', () => {
    loadSeed();
    expect(state().isLoading).toBe(false);
    expect(select(selectCustomers).map((c) => c.name)).toEqual(['Asha', 'Ben']);
  });

  it('ignores a second load while one is running (the isLoading guard)', () => {
    store.dispatch(actions.loadCustomers());
    store.dispatch(actions.loadCustomers());
    http.expectOne('data/customers.json').flush(seed());
    vi.advanceTimersByTime(300);
    expect(select(selectCustomers)).toHaveLength(2);
  });

  it('records a load failure with the HTTP status', () => {
    store.dispatch(actions.loadCustomers());
    http
      .expectOne('data/customers.json')
      .flush('nope', { status: 500, statusText: 'Server Error' });
    expect(state().loadError).toBe('Failed to load customers (500)');
    expect(state().isLoading).toBe(false);
  });

  it('rejects seed data with the wrong shape', () => {
    store.dispatch(actions.loadCustomers());
    http.expectOne('data/customers.json').flush([{ id: 'x' }]);
    expect(state().loadError).toBe('Customer seed data has an invalid format.');
  });

  it('adds a customer with the next id and closes the panel', () => {
    loadSeed();
    store.dispatch(actions.openAddCustomer());
    store.dispatch(
      actions.saveCustomer({
        id: null,
        values: { name: 'Chen', email: 'chen@example.com', city: 'Oslo', segment: 'New' },
      }),
    );
    vi.advanceTimersByTime(300);

    const customers = select(selectCustomers);
    expect(customers.map((c) => c.id)).toEqual([1, 2, 3]);
    expect(customers[2].name).toBe('Chen');
    expect(state().panel).toEqual({ type: 'closed' });
  });

  it('edits a customer in place', () => {
    loadSeed();
    store.dispatch(
      actions.saveCustomer({
        id: 2,
        values: { name: 'Ben', email: 'ben@example.com', city: 'Bristol', segment: 'Silver' },
      }),
    );
    vi.advanceTimersByTime(300);

    expect(select(selectCustomers).find((c) => c.id === 2)?.city).toBe('Bristol');
    expect(select(selectCustomers)).toHaveLength(2);
  });

  it('keeps the panel open and shows the error when a save fails', () => {
    loadSeed();
    store.dispatch(actions.openEditCustomer({ ...seed()[0], id: 99 }));
    store.dispatch(
      actions.saveCustomer({
        id: 99,
        values: { name: 'Ghost', email: 'ghost@example.com', city: '', segment: '' },
      }),
    );
    vi.advanceTimersByTime(300);

    expect(state().panel.type).toBe('form');
    expect(select(selectCustomerPanelError)).toBe('Customer 99 was not found');
  });

  it('deletes a customer and closes the panel', () => {
    loadSeed();
    store.dispatch(actions.openDeleteCustomer(seed()[0]));
    store.dispatch(actions.deleteCustomer(1));
    vi.advanceTimersByTime(300);

    expect(select(selectCustomers).map((c) => c.id)).toEqual([2]);
    expect(state().panel).toEqual({ type: 'closed' });
  });

  it('keeps the panel open and shows the error when a delete fails', () => {
    loadSeed();
    store.dispatch(actions.openDeleteCustomer({ ...seed()[0], id: 99 }));
    store.dispatch(actions.deleteCustomer(99));
    vi.advanceTimersByTime(300);

    expect(state().panel.type).toBe('delete');
    expect(select(selectCustomerPanelError)).toBe('Customer 99 was not found');
  });

  it('does not close the panel while a save is still running', () => {
    loadSeed();
    store.dispatch(actions.openEditCustomer(seed()[0]));
    store.dispatch(
      actions.saveCustomer({
        id: 1,
        values: { name: 'Asha', email: 'asha@example.com', city: 'Pune', segment: 'Gold' },
      }),
    );
    store.dispatch(actions.closeCustomerPanel());
    expect(state().panel.type).toBe('form');

    vi.advanceTimersByTime(300);
    expect(state().panel).toEqual({ type: 'closed' });
  });
});
