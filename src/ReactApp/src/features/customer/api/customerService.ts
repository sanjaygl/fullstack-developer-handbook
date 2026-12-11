import type { Customer, NewCustomer } from '../model/customerTypes';

// Mock data adapter for the customer feature. Replace these functions with HTTP
// calls when a backend is available. The middleware calls them; no component does.
const DATA_URL = `${import.meta.env.BASE_URL}data/customers.json`;
const MOCK_DELAY_MS = 300;

let dbLoad: Promise<Customer[]> | null = null;

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));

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

// Share one in-flight seed-data request so concurrent callers cannot load the
// seed data twice. The returned array is the in-memory database.
const load = (): Promise<Customer[]> => {
  if (!dbLoad) {
    dbLoad = fetch(DATA_URL)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to load customers (${response.status})`);
        }
        const data: unknown = await response.json();
        if (!isCustomerArray(data)) {
          throw new Error('Customer seed data has an invalid format.');
        }
        return data;
      })
      .catch((error: unknown) => {
        dbLoad = null;
        throw error;
      });
  }
  return dbLoad;
};

const indexOf = (list: Customer[], id: number): number => {
  const index = list.findIndex((customer) => customer.id === id);
  if (index === -1) throw new Error(`Customer ${id} was not found`);
  return index;
};

export const fetchCustomers = async (): Promise<Customer[]> =>
  delay((await load()).map((customer) => ({ ...customer })));

export const addCustomer = async (input: NewCustomer): Promise<Customer> => {
  const list = await load();
  const created: Customer = {
    ...input,
    id: Math.max(0, ...list.map((customer) => customer.id)) + 1,
  };
  list.push(created);
  return delay({ ...created });
};

export const editCustomer = async (customer: Customer): Promise<Customer> => {
  const list = await load();
  list[indexOf(list, customer.id)] = { ...customer };
  return delay({ ...customer });
};

export const removeCustomer = async (id: number): Promise<void> => {
  const list = await load();
  list.splice(indexOf(list, id), 1);
  await delay(undefined);
};
