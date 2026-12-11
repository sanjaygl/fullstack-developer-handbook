# Employee feature

The employee feature is the reference version of the people page. It uses RTK Query for data access: `createApi` defines the endpoints and generates the hooks. The customer feature is a learning copy of this page that uses classic Redux instead, so the two can be compared side by side.

## Folder structure

```
public/data/employees.json             seed data for the mock data adapter
src/features/employee/
  model/employeeTypes.ts               Employee and NewEmployee types (no framework imports)
  api/employeeService.ts               mock data adapter: fetch, add, edit and remove (replace with HTTP later)
  store/employeeApi.ts                 RTK Query API slice: endpoints, tags and generated hooks
  containers/EmployeeContainer.tsx     uses the generated hooks and passes data and callbacks to the page
  components/EmployeePage.tsx          presentational page: props only, exports EmployeePage and EmployeePanel
  components/EmployeePage.css          page layout styles
  components/EmployeeList/             table of employees with Edit and Delete buttons
  components/EmployeeForm/             add and edit form
  components/EmployeeDeleteConfirm/    delete confirmation
```

The store wiring lives in `src/store/index.ts`. It adds `[employeeApi.reducerPath]: employeeApi.reducer` to the root reducer and `employeeApi.middleware` to the middleware list. The route is `AppRoutes.Employees` (`/employees`), added in `FrameContainer.tsx`, and the side-nav entry is in `SideNav.tsx`.

The page file is named `EmployeePage.tsx` because it exports `EmployeePage`. The name `Employee` is reserved for the data type in `employeeTypes.ts`.

## Endpoints

| Endpoint | Kind | Hook | Tags |
|---|---|---|---|
| `getEmployees` | query | `useGetEmployeesQuery` | provides `Employee` |
| `getEmployee` | query | `useGetEmployeeQuery` | provides `{ type: 'Employee', id }` |
| `createEmployee` | mutation | `useCreateEmployeeMutation` | invalidates `Employee` |
| `updateEmployee` | mutation | `useUpdateEmployeeMutation` | invalidates `Employee` |
| `deleteEmployee` | mutation | `useDeleteEmployeeMutation` | invalidates `Employee` |

Each endpoint calls the matching function in `api/employeeService.ts` through the `attempt` helper. `attempt` turns a thrown error into `{ error: message }`, which is the shape RTK Query expects from `fakeBaseQuery`.

## Data flow: loading the list

The container calls `useGetEmployeesQuery()` when it mounts. RTK Query does the rest.

```
 1. EmployeeContainer.tsx       useGetEmployeesQuery() runs on mount
 2. store/employeeApi.ts        getEmployees → queryFn: attempt(fetchEmployees)
 3. api/employeeService.ts      fetchEmployees() → load() → fetch employees.json → validate → cache
                                → delay 300 ms → copies of the employees
 4. RTK Query store             stores the result under the 'employeeApi' key, tagged 'Employee'
 5. EmployeeContainer.tsx       reads data, isLoading and error from the hook
 6. EmployeePage.tsx            renders EmployeeList, the loadError alert or "Loading..."
```

Saving and deleting follow the same path, with one difference. The mutation invalidates the `Employee` tag, so RTK Query refetches `getEmployees` and the list updates. The container closes the side panel itself after `.unwrap()` resolves.

## Panel state

The side panel is local component state in `EmployeeContainer`, not Redux state. `panel` is one of `closed`, `form` (with an employee or `null` for add) or `delete`. `panelError` holds the error from the last save or delete, and is cleared whenever the panel opens or closes.

## Notes for extending the feature

- To add a field, change `Employee` and `NewEmployee` in `employeeTypes.ts`, the seed JSON, the form, the list columns, and the form's initial values.
- To replace the mock data with HTTP, change only `api/employeeService.ts`. Keep the endpoint contract in `store/employeeApi.ts` unchanged, so the components do not change.
- To refresh the list after a change made elsewhere, invalidate the `Employee` tag from another mutation. The customer feature has no equivalent, because it updates its list in the reducer.
- The page does not import from `store/`. The architecture test enforces this for components, so keep the page props-only.
- Components are function components, and the container uses the generated RTK Query hooks. This is the latest structure, and the customer feature is the one that differs from it.
