import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Employee, NewEmployee } from '../model/employeeTypes';
import {
  fetchEmployees,
  fetchEmployee,
  addEmployee,
  editEmployee,
  removeEmployee,
} from '../api/employeeService';

// RTK Query owns the employee cache and generated hooks. The data adapter is
// deliberately outside both the store and container layers.
const attempt = async <T>(request: () => Promise<T>) => {
  try {
    return { data: await request() };
  } catch (error: unknown) {
    return {
      error:
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
    };
  }
};

export const employeeApi = createApi({
  reducerPath: 'employeeApi',
  baseQuery: fakeBaseQuery<string>(),
  tagTypes: ['Employee'],
  endpoints: (builder) => ({
    getEmployees: builder.query<Employee[], void>({
      queryFn: () => attempt(fetchEmployees),
      providesTags: ['Employee'],
    }),
    getEmployee: builder.query<Employee, number>({
      queryFn: (id) => attempt(() => fetchEmployee(id)),
      providesTags: (_result, _error, id) => [
        { type: 'Employee' as const, id },
      ],
    }),
    createEmployee: builder.mutation<Employee, NewEmployee>({
      queryFn: (input) => attempt(() => addEmployee(input)),
      invalidatesTags: ['Employee'],
    }),
    updateEmployee: builder.mutation<Employee, Employee>({
      queryFn: (employee) => attempt(() => editEmployee(employee)),
      invalidatesTags: ['Employee'],
    }),
    deleteEmployee: builder.mutation<void, number>({
      queryFn: (id) => attempt(() => removeEmployee(id)),
      invalidatesTags: ['Employee'],
    }),
  }),
});

export const {
  useGetEmployeesQuery,
  useGetEmployeeQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} = employeeApi;
