import { inject } from '@angular/core';
import { Actions, createEffect } from '@ngrx/effects';
import type { Action } from '@ngrx/store';
import { catchError, concat, exhaustMap, filter, map, of } from 'rxjs';
import { CustomerService } from '../api/customer.service';
import {
  DELETE_CUSTOMER,
  LOAD_CUSTOMERS,
  SAVE_CUSTOMER,
  deleteCustomer,
  deleteCustomerFailure,
  deleteCustomerStart,
  deleteCustomerSuccess,
  loadCustomers,
  loadCustomersFailure,
  loadCustomersStart,
  loadCustomersSuccess,
  saveCustomer,
  saveCustomerFailure,
  saveCustomerStart,
  saveCustomerSuccess,
} from './customer.actions';

const errorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

// Type guards narrow a generic action to the request it represents, so the effect can read its data.
const isLoadRequest = (action: Action): action is ReturnType<typeof loadCustomers> =>
  action.type === LOAD_CUSTOMERS;
const isSaveRequest = (action: Action): action is ReturnType<typeof saveCustomer> =>
  action.type === SAVE_CUSTOMER;
const isDeleteRequest = (action: Action): action is ReturnType<typeof deleteCustomer> =>
  action.type === DELETE_CUSTOMER;

// These effects are the NgRx version of the React customerMiddleware. Each one uses exhaustMap,
// which ignores a new request while one of the same kind is running. That is the same job as
// the React isLoading, isSaving and isDeleting checks.
export const loadCustomersEffect = createEffect(
  (actions$ = inject(Actions), service = inject(CustomerService)) =>
    actions$.pipe(
      filter(isLoadRequest),
      exhaustMap(() =>
        concat(
          of(loadCustomersStart()),
          service.fetchCustomers().pipe(
            map((customers) => loadCustomersSuccess(customers)),
            catchError((error: unknown) =>
              of(loadCustomersFailure(errorMessage(error, 'Could not load customers.'))),
            ),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const saveCustomerEffect = createEffect(
  (actions$ = inject(Actions), service = inject(CustomerService)) =>
    actions$.pipe(
      filter(isSaveRequest),
      exhaustMap(({ data: { id, values } }) =>
        concat(
          of(saveCustomerStart()),
          (id === null
            ? service.addCustomer(values)
            : service.editCustomer({ ...values, id })
          ).pipe(
            map((customer) => saveCustomerSuccess(customer)),
            catchError((error: unknown) =>
              of(saveCustomerFailure(errorMessage(error, 'Could not save the customer.'))),
            ),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const deleteCustomerEffect = createEffect(
  (actions$ = inject(Actions), service = inject(CustomerService)) =>
    actions$.pipe(
      filter(isDeleteRequest),
      exhaustMap(({ data: id }) =>
        concat(
          of(deleteCustomerStart()),
          service.removeCustomer(id).pipe(
            map(() => deleteCustomerSuccess(id)),
            catchError((error: unknown) =>
              of(deleteCustomerFailure(errorMessage(error, 'Could not delete the customer.'))),
            ),
          ),
        ),
      ),
    ),
  { functional: true },
);

export const customerEffects = {
  loadCustomersEffect,
  saveCustomerEffect,
  deleteCustomerEffect,
};
