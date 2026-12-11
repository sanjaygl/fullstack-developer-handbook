import { DataTable, type DataTableColumn } from '@demo/platform-ui';
import type { Employee } from '../../model/employeeTypes';
import './EmployeeList.css';

interface EmployeeListProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export default function EmployeeList({
  employees,
  onEdit,
  onDelete,
}: EmployeeListProps) {
  const columns: DataTableColumn<Employee>[] = [
    { key: 'name', header: 'Name', render: (employee) => employee.name },
    { key: 'email', header: 'Email', render: (employee) => employee.email },
    {
      key: 'department',
      header: 'Department',
      render: (employee) => employee.department,
    },
    { key: 'role', header: 'Role', render: (employee) => employee.role },
    {
      key: 'actions',
      header: 'Actions',
      render: (employee) => (
        <div className="employee-actions">
          <button
            type="button"
            onClick={() => onEdit(employee)}
            aria-label={`Edit ${employee.name}`}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(employee)}
            aria-label={`Delete ${employee.name}`}
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={employees}
      getRowKey={(employee) => employee.id}
      emptyMessage="No employees yet."
    />
  );
}
