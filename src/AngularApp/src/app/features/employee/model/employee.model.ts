// Framework-independent employee contracts: no Angular or NgRx imports.
export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
}

// A new employee has no id yet; the data service assigns one.
export type NewEmployee = Omit<Employee, 'id'>;

// The side panel is in one of three states. The page owns this; the view only renders it.
export type EmployeePanel =
  | { type: 'closed' }
  | { type: 'form'; employee: Employee | null }
  | { type: 'delete'; employee: Employee };
