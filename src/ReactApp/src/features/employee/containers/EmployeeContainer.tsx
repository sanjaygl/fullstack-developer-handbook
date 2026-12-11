import { useState } from 'react';
import EmployeePage, { type EmployeePanel } from '../components/EmployeePage';
import {
  useGetEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} from '../store/employeeApi';
import type { Employee, NewEmployee } from '../model/employeeTypes';

const errorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof error.data === 'string'
  ) {
    return error.data;
  }
  return fallback;
};

export default function EmployeeContainer() {
  const [panel, setPanel] = useState<EmployeePanel>({ type: 'closed' });
  const [panelError, setPanelError] = useState<string | null>(null);

  const {
    data: employees = [],
    error: employeesError,
    isLoading,
    isError,
  } = useGetEmployeesQuery();

  const [createEmployee, { isLoading: isCreating }] =
    useCreateEmployeeMutation();

  const [updateEmployee, { isLoading: isUpdating }] =
    useUpdateEmployeeMutation();

  const [deleteEmployee, { isLoading: isDeleting }] =
    useDeleteEmployeeMutation();

  const isSaving = isCreating || isUpdating;

  const closePanel = () => {
    if (isSaving || isDeleting) return;
    setPanel({ type: 'closed' });
    setPanelError(null);
  };

  const openAdd = () => {
    setPanelError(null);
    setPanel({ type: 'form', employee: null });
  };

  const openEdit = (employee: Employee) => {
    setPanelError(null);
    setPanel({ type: 'form', employee });
  };

  const openDelete = (employee: Employee) => {
    setPanelError(null);
    setPanel({ type: 'delete', employee });
  };

  const handleSave = async (values: NewEmployee) => {
    if (panel.type !== 'form' || isSaving) return;
    try {
      if (panel.employee) {
        await updateEmployee({ ...values, id: panel.employee.id }).unwrap();
      } else {
        await createEmployee(values).unwrap();
      }
      setPanel({ type: 'closed' });
      setPanelError(null);
    } catch (error: unknown) {
      setPanelError(errorMessage(error, 'Could not save the employee.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (panel.type !== 'delete' || isDeleting) return;
    try {
      await deleteEmployee(panel.employee.id).unwrap();
      setPanel({ type: 'closed' });
      setPanelError(null);
    } catch (error: unknown) {
      setPanelError(errorMessage(error, 'Could not delete the employee.'));
    }
  };

  return (
    <EmployeePage
      employees={employees}
      isLoading={isLoading}
      loadError={
        isError
          ? errorMessage(employeesError, 'Could not load employees.')
          : null
      }
      panelError={panelError}
      panel={panel}
      isSaving={isSaving}
      isDeleting={isDeleting}
      onAdd={openAdd}
      onEdit={openEdit}
      onDelete={openDelete}
      onClosePanel={closePanel}
      onSave={handleSave}
      onConfirmDelete={handleConfirmDelete}
    />
  );
}
