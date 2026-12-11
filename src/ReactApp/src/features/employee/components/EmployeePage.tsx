import type { Employee, NewEmployee } from '../model/employeeTypes';
import { SidePanel } from '@demo/platform-ui';
import EmployeeList from './EmployeeList/EmployeeList';
import EmployeeForm from './EmployeeForm/EmployeeForm';
import EmployeeDeleteConfirm from './EmployeeDeleteConfirm/EmployeeDeleteConfirm';
import './EmployeePage.css';

export type EmployeePanel =
  | { type: 'closed' }
  | { type: 'form'; employee: Employee | null }
  | { type: 'delete'; employee: Employee };

interface EmployeePageProps {
  employees: Employee[];
  isLoading: boolean;
  loadError: string | null;
  panelError: string | null;
  panel: EmployeePanel;
  isSaving: boolean;
  isDeleting: boolean;
  onAdd: () => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
  onClosePanel: () => void;
  onSave: (values: NewEmployee) => void;
  onConfirmDelete: () => void;
}

export default function EmployeePage({
  employees,
  isLoading,
  loadError,
  panelError,
  panel,
  isSaving,
  isDeleting,
  onAdd,
  onEdit,
  onDelete,
  onClosePanel,
  onSave,
  onConfirmDelete,
}: EmployeePageProps) {
  return (
    <section className="employee-page">
      <div className="employee-page-header">
        <h2>Employees</h2>
        <button type="button" className="employee-add" onClick={onAdd}>
          Add employee
        </button>
      </div>

      {loadError && (
        <p role="alert" className="employee-error">
          {loadError}
        </p>
      )}

      {isLoading ? (
        <p className="employee-status" role="status">
          Loading...
        </p>
      ) : (
        <EmployeeList
          employees={employees}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}

      {panel.type === 'form' && (
        <SidePanel
          title={panel.employee ? 'Edit employee' : 'Add employee'}
          onClose={onClosePanel}
        >
          <EmployeeForm
            employee={panel.employee}
            error={panelError}
            isSaving={isSaving}
            onSubmit={onSave}
            onCancel={onClosePanel}
          />
        </SidePanel>
      )}

      {panel.type === 'delete' && (
        <SidePanel title="Delete employee" onClose={onClosePanel}>
          <EmployeeDeleteConfirm
            employee={panel.employee}
            error={panelError}
            isDeleting={isDeleting}
            onConfirm={onConfirmDelete}
            onCancel={onClosePanel}
          />
        </SidePanel>
      )}
    </section>
  );
}
