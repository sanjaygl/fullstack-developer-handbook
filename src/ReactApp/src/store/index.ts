import { combineReducers, configureStore } from '@reduxjs/toolkit';
import chartReducer from '../features/chart/store/chartSlice';
import appReducer from './app/appSlice';
import layoutReducer from './layout/layoutSlice';
import { employeeApi } from '../features/employee/store/employeeApi';
import customerReducer from '../features/customer/store/customerReducer';
import chartService from '../features/chart/middleware/chartService';
import customerMiddleware from '../features/customer/middleware/customerMiddleware';

const rootReducer = combineReducers({
  app: appReducer,
  chart: chartReducer,
  layout: layoutReducer,
  customer: customerReducer,
  [employeeApi.reducerPath]: employeeApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

// Create a fresh store per invocation; main.tsx owns the app instance and tests
// can create isolated stores. Middleware is registered at the store boundary.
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

export type AppStore = ReturnType<typeof createAppStore>;
export type AppDispatch = AppStore['dispatch'];
