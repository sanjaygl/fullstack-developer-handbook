import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Employee, NewEmployee } from '../../model/employeeTypes';
import './EmployeeForm.css';

interface EmployeeFormProps {
  employee: Employee | null;
  error: string | null;
  isSaving: boolean;
  onSubmit: (values: NewEmployee) => void;
  onCancel: () => void;
}

const emptyValues: NewEmployee = {
  name: '',
  email: '',
  department: '',
  role: '',
};

export default function EmployeeForm({
  employee,
  error,
  isSaving,
  onSubmit,
  onCancel,
}: EmployeeFormProps) {
  const [values, setValues] = useState<NewEmployee>(() =>
    employee
      ? {
          name: employee.name,
          email: employee.email,
          department: employee.department,
          role: employee.role,
        }
      : { ...emptyValues },
  );
  const [validation, setValidation] = useState<string | null>(null);

  const handleChange =
    (field: keyof NewEmployee) => (event: ChangeEvent<HTMLInputElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
      setValidation(null);
    };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const name = values.name.trim();
    const email = values.email.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setValidation('Enter a name and a valid email address.');
      return;
    }

    setValidation(null);
    onSubmit({
      name,
      email,
      department: values.department.trim(),
      role: values.role.trim(),
    });
  };

  const message = validation ?? error;

  return (
    <form className="employee-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input
          name="name"
          autoFocus
          aria-describedby={message ? 'employee-form-error' : undefined}
          autoComplete="name"
          value={values.name}
          onChange={handleChange('name')}
          required
          disabled={isSaving}
        />
      </label>
      <label>
        Email
        <input
          name="email"
          aria-describedby={message ? 'employee-form-error' : undefined}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange('email')}
          required
          disabled={isSaving}
        />
      </label>
      <label>
        Department
        <input
          name="department"
          value={values.department}
          onChange={handleChange('department')}
          disabled={isSaving}
        />
      </label>
      <label>
        Role
        <input
          name="role"
          value={values.role}
          onChange={handleChange('role')}
          disabled={isSaving}
        />
      </label>

      {message && (
        <p id="employee-form-error" role="alert" className="employee-error">
          {message}
        </p>
      )}

      <div className="employee-form-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : employee ? 'Save changes' : 'Add employee'}
        </button>
        <button type="button" onClick={onCancel} disabled={isSaving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
