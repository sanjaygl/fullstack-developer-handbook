import type { Employee } from '../../model/employeeTypes';
import './EmployeeDeleteConfirm.css';

interface EmployeeDeleteConfirmProps {
  employee: Employee;
  error: string | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function EmployeeDeleteConfirm({
  employee,
  error,
  isDeleting,
  onConfirm,
  onCancel,
}: EmployeeDeleteConfirmProps) {
  return (
    <div className="employee-delete">
      <p>
        Delete <strong>{employee.name}</strong>? This cannot be undone.
      </p>

      {error && (
        <p role="alert" className="employee-delete-error">
          {error}
        </p>
      )}

      <div className="employee-delete-actions">
        <button
          type="button"
          className="employee-delete-confirm"
          onClick={onConfirm}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
        <button type="button" onClick={onCancel} disabled={isDeleting}>
          Cancel
        </button>
      </div>
    </div>
  );
}
