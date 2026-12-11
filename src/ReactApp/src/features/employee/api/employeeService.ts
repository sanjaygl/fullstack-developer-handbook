import type { Employee, NewEmployee } from '../model/employeeTypes';

// Mock data adapter used by RTK Query. Replace these functions with HTTP calls
// when a backend is available; keep the endpoint contract in employeeApi.ts.
const DATA_URL = `${import.meta.env.BASE_URL}data/employees.json`;
const MOCK_DELAY_MS = 300;

let db: Employee[] | null = null;
let dbLoad: Promise<Employee[]> | null = null;

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));

// Share one in-flight seed-data request so concurrent callers cannot initialize
// separate in-memory databases.
const load = async (): Promise<Employee[]> => {
  if (db) return db;

  if (!dbLoad) {
    dbLoad = fetch(DATA_URL)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to load employees (${response.status})`);
        }

        const data: unknown = await response.json();
        if (
          !Array.isArray(data) ||
          !data.every(
            (item): item is Employee =>
              typeof item === 'object' &&
              item !== null &&
              typeof item.id === 'number' &&
              typeof item.name === 'string' &&
              typeof item.email === 'string' &&
              typeof item.department === 'string' &&
              typeof item.role === 'string',
          )
        ) {
          throw new Error('Employee seed data has an invalid format.');
        }

        db = data;
        return data;
      })
      .catch((error: unknown) => {
        dbLoad = null;
        throw error;
      });
  }

  return dbLoad;
};

const indexOf = (list: Employee[], id: number): number => {
  const index = list.findIndex((employee) => employee.id === id);
  if (index === -1) throw new Error(`Employee ${id} was not found`);
  return index;
};

export const fetchEmployees = async (): Promise<Employee[]> =>
  delay((await load()).map((employee) => ({ ...employee })));

export const fetchEmployee = async (id: number): Promise<Employee> => {
  const list = await load();
  return delay({ ...list[indexOf(list, id)] });
};

export const addEmployee = async (input: NewEmployee): Promise<Employee> => {
  const list = await load();
  const created: Employee = {
    ...input,
    id: Math.max(0, ...list.map((employee) => employee.id)) + 1,
  };
  list.push(created);
  return delay({ ...created });
};

export const editEmployee = async (employee: Employee): Promise<Employee> => {
  const list = await load();
  list[indexOf(list, employee.id)] = { ...employee };
  return delay({ ...employee });
};

export const removeEmployee = async (id: number): Promise<void> => {
  const list = await load();
  list.splice(indexOf(list, id), 1);
  await delay(undefined);
};
