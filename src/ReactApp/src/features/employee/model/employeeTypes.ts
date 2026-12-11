export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  role: string;
}

// A new employee has no id yet; the data service assigns one.
export type NewEmployee = Omit<Employee, 'id'>;
