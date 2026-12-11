# Redux workflow in the demo

This document shows how Redux works in this app, using the code in this repository. It covers the store, state, actions, reducers, middleware and selectors, and how a click becomes a screen update. The chart feature shows the RTK style, and the customer feature shows the classic style that matches UI3.

## The building blocks

| Block | Where it lives | Job |
|---|---|---|
| Store | `src/store/index.ts` | Holds the whole state. `createAppStore` builds it from the reducers and middleware |
| State | Each slice's `initialState` | The data. Components read it and never change it directly |
| Action | `chartActions.ts`, `customerActions.ts` | A plain object `{ type, data, error, meta }` that describes what happened |
| Reducer | `chartSlice.ts`, `customerReducer.ts`, `appSlice.ts` | A pure function `(state, action) => newState` |
| Middleware | `chartService.ts`, `customerMiddleware.ts` | Runs between dispatch and the reducer. Does side effects such as fetching data |
| Selector | `customerSelectors.ts` | Reads one piece of state, so components do not depend on its shape |
| Provider | `src/main.tsx` | Makes the store available to every connected component |

## The root store

`src/store/index.ts` combines the slices and registers the middleware:

```ts
const rootReducer = combineReducers({
  app: appReducer,           // login user (appSlice.ts)
  chart: chartReducer,       // RTK slice
  layout: layoutReducer,     // side nav state
  customer: customerReducer, // classic Redux reducer
  [employeeApi.reducerPath]: employeeApi.reducer, // RTK Query cache
});

export const createAppStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        chartService,
        customerMiddleware,
        employeeApi.middleware,
      ),
  });
```

`main.tsx` creates the store once, with the saved login as `preloadedState`, and wraps the app in `<Provider store={store}>`. Every connected component can then reach the store.

## Example 1: RTK style (chart)

The chart feature uses Redux Toolkit. `createAction` makes the action creators, and `createSlice` makes the reducer.

**Action creators** (`chartActions.ts`): `loadChartData` is what the page dispatches. `loadChartStart`, `loadChartSuccess` and `loadChartFailure` are what the middleware dispatches after the request.

**Reducer** (`chartSlice.ts`): RTK lets you change the draft in place. Immer turns the change into a new object.

```ts
.addCase(loadChartSuccess, (state, action) => {
  state.isLoading = false;
  state.data = action.payload;
});
```

**Middleware** (`chartService.ts`): the middleware handles the request, and the reducer only records the result.

```ts
const chartService: Middleware = (store) => (next) => (action) => {
  if (!loadChartData.match(action)) return next(action);

  const result = next(action);
  if (store.getState().chart.isLoading) return result; // ignore duplicate clicks

  store.dispatch(loadChartStart());
  void fetchChartData(action.payload).then(
    (data) => store.dispatch(loadChartSuccess(data)),
    (error) => store.dispatch(loadChartFailure(errorMessage(error))),
  );
  return result;
};
```

The flow when the user clicks "Load data" on the Chart page:

```
ChartContainer    dispatch(loadChartData(shouldFail))
chartService      next(action)  → the reducer sees loadChartData (no state change)
chartService      isLoading? no → dispatch(loadChartStart())   → isLoading = true
chartService      fetch chart.json after 800 ms
chartService      dispatch(loadChartSuccess(data))             → data stored
ChartContainer    re-renders with the new state through its selector
```

## Example 2: classic style (customer)

The customer feature uses the UI3 style, with string constants, action creators and a `switch` reducer. Every action has the same shape: `{ type, data, error, meta }`.

**Constants and creators** (`customerActions.ts`):

```ts
export const LOAD_CUSTOMERS = 'LOAD_CUSTOMERS';
export const LOAD_CUSTOMERS_SUCCESS = 'LOAD_CUSTOMERS_SUCCESS';

export const loadCustomers = () => createCustomerAction(LOAD_CUSTOMERS);
export const loadCustomersSuccess = (data: Customer[]) =>
  createCustomerAction(LOAD_CUSTOMERS_SUCCESS, data);
```

**Reducer** (`customerReducer.ts`): a `switch` that returns new objects. It never changes the state in place.

```ts
switch (action.type) {
  case LOAD_CUSTOMERS_SUCCESS:
    return loadSuccess(state, action.data);
  // ...
}
```

**Middleware** (`customerMiddleware.ts`): it calls `next(rawAction)` first, so the reducer sees the request. Then it starts the work and dispatches the progress actions.

```ts
switch (action.type) {
  case LOAD_CUSTOMERS:
    if (store.getState().customer.isLoading) break;
    store.dispatch(loadCustomersStart());
    // call the mock adapter, then dispatch loadCustomersSuccess or loadCustomersFailure
    break;
}
```

**Selectors** (`customerSelectors.ts`): components read the state through these functions.

```ts
export const getCustomers = (state: RootState) => getCustomerState(state).items;
```

**Container** (`CustomerContainer.tsx`): `connect` maps state to props and actions to callbacks, so the page only gets props.

```ts
const mapStateToProps = (state: RootState) => ({
  customers: getCustomers(state),
  // ...
});

const mapDispatchToProps = (dispatch: AppDispatch) => ({
  onLoad: () => dispatch(loadCustomers()),
  // ...
});

export default connect(mapStateToProps, mapDispatchToProps)(CustomerPage);
```

## Putting it together: one click

Clicking **Save** in the customer form:

```
1. CustomerForm (class)       handleSubmit → onSubmit(values)
2. CustomerPage (class)       onSave(id, values)
3. CustomerContainer          dispatch(saveCustomer({ id, values }))
4. Store                      runs the reducer for SAVE_CUSTOMER (no change)
5. customerMiddleware         isSaving? no → dispatch(saveCustomerStart())
6. Store                      reducer sets isSaving = true
7. customerMiddleware         calls the mock adapter, then dispatches saveCustomerSuccess(customer)
8. Store                      reducer updates items and closes the panel
9. CustomerContainer          mapStateToProps gives new items, the page re-renders
```

## The login path (app slice)

The login is the smallest Redux flow in the app:

```
AppContainer  onLogin → saveAuth(user) → dispatch(setUser(user))
appSlice      setUser reducer stores state.app.user
AppContainer  useSelector(state.app.user) → renders the app instead of the login page
```

On page load, the saved user is passed to the store through `preloadedState` in `main.tsx`. The full login flow is in `login-flow.md`.

## Rules to follow

- Reducers must be pure. They must not fetch data, read the clock, or write to storage.
- Side effects go in middleware, or in a container that calls `saveAuth`-style helpers. The reducer stays free of them.
- Components read state only through selectors or `useSelector`, and change it only by dispatching actions.
- Guard duplicate requests in the middleware by checking an `isLoading` flag before starting work.
- Keep action types as constants (classic style) or let `createAction` generate them (RTK style). Do not type the strings in several places.

## Where to look next

- `employee-feature.md`: RTK Query, which generates the actions, the cache and the hooks.
- `customer-feature.md`: a full comparison of the two styles.
- `login-flow.md`: the login path file by file.
- `architecture.md`: where each layer sits in the folder structure.
