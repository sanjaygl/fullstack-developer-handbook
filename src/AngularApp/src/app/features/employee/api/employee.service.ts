import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Employee, NewEmployee } from '../model/employee.model';

// Mock data adapter, a port of the React employeeService. Replace these methods with HTTP calls
// when a backend is available; the EmployeeData service and the components do not change.
const DATA_URL = 'data/employees.json';
const MOCK_DELAY_MS = 300;

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS));

const isEmployeeArray = (value: unknown): value is Employee[] =>
  Array.isArray(value) &&
  value.every(
    (item): item is Employee =>
      typeof item === 'object' &&
      item !== null &&
      typeof item.id === 'number' &&
      typeof item.name === 'string' &&
      typeof item.email === 'string' &&
      typeof item.department === 'string' &&
      typeof item.role === 'string',
  );

const indexOf = (list: Employee[], id: number): number => {
  const index = list.findIndex((employee) => employee.id === id);
  if (index === -1) throw new Error(`Employee ${id} was not found`);
  return index;
};

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);

  // The in-memory database. Changes are lost on a page refresh, as in the React app.
  private db: Employee[] | null = null;
  private dbLoad: Promise<Employee[]> | null = null;

  // Shares one in-flight seed request, so concurrent callers cannot create two databases.
  private load(): Promise<Employee[]> {
    if (this.db) return Promise.resolve(this.db);

    this.dbLoad ??= firstValueFrom(this.http.get<unknown>(DATA_URL))
      .then((data) => {
        if (!isEmployeeArray(data)) {
          throw new Error('Employee seed data has an invalid format.');
        }
        this.db = data;
        return data;
      })
      .catch((error: unknown) => {
        this.dbLoad = null;
        throw error instanceof Error ? error : new Error('Could not load employee data.');
      });
    return this.dbLoad;
  }

  async fetchEmployees(): Promise<Employee[]> {
    const list = await this.load();
    return delay(list.map((employee) => ({ ...employee })));
  }

  async addEmployee(input: NewEmployee): Promise<Employee> {
    const list = await this.load();
    const created: Employee = {
      ...input,
      id: Math.max(0, ...list.map((employee) => employee.id)) + 1,
    };
    list.push(created);
    return delay({ ...created });
  }

  async editEmployee(employee: Employee): Promise<Employee> {
    const list = await this.load();
    list[indexOf(list, employee.id)] = { ...employee };
    return delay({ ...employee });
  }

  async removeEmployee(id: number): Promise<void> {
    const list = await this.load();
    list.splice(indexOf(list, id), 1);
    await delay(undefined);
  }
}
