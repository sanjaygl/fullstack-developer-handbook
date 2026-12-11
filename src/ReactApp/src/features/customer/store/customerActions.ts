import type { Customer, NewCustomer } from '../model/customerTypes';

// Action types, in the UI3 style: one string constant per action.
export const LOAD_CUSTOMERS = 'LOAD_CUSTOMERS';
export const LOAD_CUSTOMERS_START = 'LOAD_CUSTOMERS_START';
export const LOAD_CUSTOMERS_SUCCESS = 'LOAD_CUSTOMERS_SUCCESS';
export const LOAD_CUSTOMERS_FAILURE = 'LOAD_CUSTOMERS_FAILURE';

export const SAVE_CUSTOMER = 'SAVE_CUSTOMER';
export const SAVE_CUSTOMER_START = 'SAVE_CUSTOMER_START';
export const SAVE_CUSTOMER_SUCCESS = 'SAVE_CUSTOMER_SUCCESS';
export const SAVE_CUSTOMER_FAILURE = 'SAVE_CUSTOMER_FAILURE';

export const DELETE_CUSTOMER = 'DELETE_CUSTOMER';
export const DELETE_CUSTOMER_START = 'DELETE_CUSTOMER_START';
export const DELETE_CUSTOMER_SUCCESS = 'DELETE_CUSTOMER_SUCCESS';
export const DELETE_CUSTOMER_FAILURE = 'DELETE_CUSTOMER_FAILURE';

export const OPEN_ADD_CUSTOMER = 'OPEN_ADD_CUSTOMER';
export const OPEN_EDIT_CUSTOMER = 'OPEN_EDIT_CUSTOMER';
export const OPEN_DELETE_CUSTOMER = 'OPEN_DELETE_CUSTOMER';
export const CLOSE_CUSTOMER_PANEL = 'CLOSE_CUSTOMER_PANEL';

// Same shape as the UI3 actions: { type, data, error, meta }.
export type CustomerAction<T = unknown> = {
  type: string;
  data?: T;
  error?: boolean;
  meta?: object;
};

const createCustomerAction = <T>(
  type: string,
  data?: T,
  error = false,
): CustomerAction<T> => ({ type, data, error, meta: {} });

// Request actions: the customerMiddleware handles these.
export const loadCustomers = () => createCustomerAction(LOAD_CUSTOMERS);

export const saveCustomer = (data: {
  id: number | null;
  values: NewCustomer;
}) => createCustomerAction(SAVE_CUSTOMER, data);

export const deleteCustomer = (data: number) =>
  createCustomerAction(DELETE_CUSTOMER, data);

// Progress actions: the middleware dispatches these, and the reducer records them.
export const loadCustomersStart = () =>
  createCustomerAction(LOAD_CUSTOMERS_START);

export const loadCustomersSuccess = (data: Customer[]) =>
  createCustomerAction(LOAD_CUSTOMERS_SUCCESS, data);

export const loadCustomersFailure = (data: string) =>
  createCustomerAction(LOAD_CUSTOMERS_FAILURE, data, true);

export const saveCustomerStart = () =>
  createCustomerAction(SAVE_CUSTOMER_START);

export const saveCustomerSuccess = (data: Customer) =>
  createCustomerAction(SAVE_CUSTOMER_SUCCESS, data);

export const saveCustomerFailure = (data: string) =>
  createCustomerAction(SAVE_CUSTOMER_FAILURE, data, true);

export const deleteCustomerStart = () =>
  createCustomerAction(DELETE_CUSTOMER_START);

export const deleteCustomerSuccess = (data: number) =>
  createCustomerAction(DELETE_CUSTOMER_SUCCESS, data);

export const deleteCustomerFailure = (data: string) =>
  createCustomerAction(DELETE_CUSTOMER_FAILURE, data, true);

// Panel actions: handled directly by the reducer.
export const openAddCustomer = () => createCustomerAction(OPEN_ADD_CUSTOMER);

export const openEditCustomer = (data: Customer) =>
  createCustomerAction(OPEN_EDIT_CUSTOMER, data);

export const openDeleteCustomer = (data: Customer) =>
  createCustomerAction(OPEN_DELETE_CUSTOMER, data);

export const closeCustomerPanel = () =>
  createCustomerAction(CLOSE_CUSTOMER_PANEL);
