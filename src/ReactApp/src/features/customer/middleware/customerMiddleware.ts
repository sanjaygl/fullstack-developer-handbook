import type { Middleware } from 'redux';
import {
  addCustomer,
  editCustomer,
  fetchCustomers,
  removeCustomer,
} from '../api/customerService';
import type { NewCustomer } from '../model/customerTypes';
import {
  LOAD_CUSTOMERS,
  SAVE_CUSTOMER,
  DELETE_CUSTOMER,
  type CustomerAction,
  loadCustomersStart,
  loadCustomersSuccess,
  loadCustomersFailure,
  saveCustomerStart,
  saveCustomerSuccess,
  saveCustomerFailure,
  deleteCustomerStart,
  deleteCustomerSuccess,
  deleteCustomerFailure,
} from '../store/customerActions';

const errorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

// Service middleware in the UI3 style: it reacts to request actions, calls the
// data functions, and dispatches start/success/failure actions for the reducer.
const customerMiddleware: Middleware = (store) => (next) => (rawAction) => {
  // Pass the request action on first, as chartService does.
  const result = next(rawAction);
  const action = rawAction as CustomerAction;

  switch (action.type) {
    case LOAD_CUSTOMERS:
      // Ignore a second load while one is running (for example a double mount).
      if (store.getState().customer.isLoading) break;
      store.dispatch(loadCustomersStart());
      void fetchCustomers().then(
        (customers) => store.dispatch(loadCustomersSuccess(customers)),
        (error: unknown) =>
          store.dispatch(
            loadCustomersFailure(
              errorMessage(error, 'Could not load customers.'),
            ),
          ),
      );
      break;

    case SAVE_CUSTOMER: {
      if (store.getState().customer.isSaving) break;
      store.dispatch(saveCustomerStart());
      const { id, values } = action.data as {
        id: number | null;
        values: NewCustomer;
      };
      const request =
        id === null ? addCustomer(values) : editCustomer({ ...values, id });
      void request.then(
        (customer) => store.dispatch(saveCustomerSuccess(customer)),
        (error: unknown) =>
          store.dispatch(
            saveCustomerFailure(
              errorMessage(error, 'Could not save the customer.'),
            ),
          ),
      );
      break;
    }

    case DELETE_CUSTOMER: {
      if (store.getState().customer.isDeleting) break;
      store.dispatch(deleteCustomerStart());
      const id = action.data as number;
      void removeCustomer(id).then(
        () => store.dispatch(deleteCustomerSuccess(id)),
        (error: unknown) =>
          store.dispatch(
            deleteCustomerFailure(
              errorMessage(error, 'Could not delete the customer.'),
            ),
          ),
      );
      break;
    }

    default:
      break;
  }

  return result;
};

export default customerMiddleware;
