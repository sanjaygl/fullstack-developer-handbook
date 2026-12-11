import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, delay, map, shareReplay, throwError } from 'rxjs';
import type { Customer, NewCustomer } from '../model/customer.model';

// Mock data adapter for the customer feature. Replace these methods with HTTP calls when a backend
// is available. The effects call them; no component does.
const DATA_URL = 'data/customers.json';
const MOCK_DELAY_MS = 300;

const isCustomerArray = (value: unknown): value is Customer[] =>
  Array.isArray(value) &&
  value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'number' &&
      typeof item.name === 'string' &&
      typeof item.email === 'string' &&
      typeof item.city === 'string' &&
      typeof item.segment === 'string',
  );

const indexOf = (list: Customer[], id: number): number => {
  const index = list.findIndex((customer) => customer.id === id);
  if (index === -1) throw new Error(`Customer ${id} was not found`);
  return index;
};

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private readonly http = inject(HttpClient);

  // One shared, cached seed list: the in-memory database. shareReplay resets on error,
  // so a failed load is retried on the next request.
  private readonly db$: Observable<Customer[]> = this.http.get<unknown>(DATA_URL).pipe(
    catchError((error: unknown) =>
      throwError(() =>
        error instanceof HttpErrorResponse
          ? new Error(`Failed to load customers (${error.status})`)
          : error,
      ),
    ),
    map((data) => {
      if (!isCustomerArray(data)) {
        throw new Error('Customer seed data has an invalid format.');
      }
      return data;
    }),
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  fetchCustomers(): Observable<Customer[]> {
    return this.db$.pipe(
      map((list) => list.map((customer) => ({ ...customer }))),
      delay(MOCK_DELAY_MS),
    );
  }

  addCustomer(input: NewCustomer): Observable<Customer> {
    return this.db$.pipe(
      map((list) => {
        const created: Customer = {
          ...input,
          id: Math.max(0, ...list.map((customer) => customer.id)) + 1,
        };
        list.push(created);
        return { ...created };
      }),
      delay(MOCK_DELAY_MS),
    );
  }

  editCustomer(customer: Customer): Observable<Customer> {
    return this.db$.pipe(
      map((list) => {
        list[indexOf(list, customer.id)] = { ...customer };
        return { ...customer };
      }),
      delay(MOCK_DELAY_MS),
    );
  }

  removeCustomer(id: number): Observable<void> {
    return this.db$.pipe(
      map((list) => {
        list.splice(indexOf(list, id), 1);
      }),
      delay(MOCK_DELAY_MS),
    );
  }
}
