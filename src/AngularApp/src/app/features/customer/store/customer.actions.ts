import type { Customer, NewCustomer } from '../model/customer.model';

// Classic style: one string constant per action type, and plain creator functions.
// Every action has the UI3 shape { type, data, error, meta }. This is the contrast with the
// chart feature, which uses createActionGroup.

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

// The one creator behind every action. The literal type T keeps each action distinguishable.
const createCustomerAction = <T extends string, D>(
  type: T,
  data: D,
  error = false,
): { type: T; data: D; error: boolean; meta: object } => ({ type, data, error, meta: {} });

// Request actions: the effects handle these.
export const loadCustomers = () => createCustomerAction(LOAD_CUSTOMERS, undefined);

export const saveCustomer = (data: { id: number | null; values: NewCustomer }) =>
  createCustomerAction(SAVE_CUSTOMER, data);

export const deleteCustomer = (id: number) => createCustomerAction(DELETE_CUSTOMER, id);

// Progress actions: the effects dispatch these, and the reducer records them.
export const loadCustomersStart = () => createCustomerAction(LOAD_CUSTOMERS_START, undefined);

export const loadCustomersSuccess = (data: Customer[]) =>
  createCustomerAction(LOAD_CUSTOMERS_SUCCESS, data);

export const loadCustomersFailure = (message: string) =>
  createCustomerAction(LOAD_CUSTOMERS_FAILURE, message, true);

export const saveCustomerStart = () => createCustomerAction(SAVE_CUSTOMER_START, undefined);

export const saveCustomerSuccess = (data: Customer) =>
  createCustomerAction(SAVE_CUSTOMER_SUCCESS, data);

export const saveCustomerFailure = (message: string) =>
  createCustomerAction(SAVE_CUSTOMER_FAILURE, message, true);

export const deleteCustomerStart = () => createCustomerAction(DELETE_CUSTOMER_START, undefined);

export const deleteCustomerSuccess = (id: number) =>
  createCustomerAction(DELETE_CUSTOMER_SUCCESS, id);

export const deleteCustomerFailure = (message: string) =>
  createCustomerAction(DELETE_CUSTOMER_FAILURE, message, true);

// Panel actions: handled directly by the reducer.
export const openAddCustomer = () => createCustomerAction(OPEN_ADD_CUSTOMER, undefined);

export const openEditCustomer = (customer: Customer) =>
  createCustomerAction(OPEN_EDIT_CUSTOMER, customer);

export const openDeleteCustomer = (customer: Customer) =>
  createCustomerAction(OPEN_DELETE_CUSTOMER, customer);

export const closeCustomerPanel = () => createCustomerAction(CLOSE_CUSTOMER_PANEL, undefined);

// Every action the customer feature can handle. The reducer switches on `type`, and TypeScript
// narrows `data` in each case.
export type CustomerAction =
  | ReturnType<typeof loadCustomers>
  | ReturnType<typeof saveCustomer>
  | ReturnType<typeof deleteCustomer>
  | ReturnType<typeof loadCustomersStart>
  | ReturnType<typeof loadCustomersSuccess>
  | ReturnType<typeof loadCustomersFailure>
  | ReturnType<typeof saveCustomerStart>
  | ReturnType<typeof saveCustomerSuccess>
  | ReturnType<typeof saveCustomerFailure>
  | ReturnType<typeof deleteCustomerStart>
  | ReturnType<typeof deleteCustomerSuccess>
  | ReturnType<typeof deleteCustomerFailure>
  | ReturnType<typeof openAddCustomer>
  | ReturnType<typeof openEditCustomer>
  | ReturnType<typeof openDeleteCustomer>
  | ReturnType<typeof closeCustomerPanel>;
