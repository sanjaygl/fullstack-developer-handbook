import { Routes } from '@angular/router';
import { Frame } from './shell/frame/frame';
import { LoginPage } from './shell/login/login-page';
import { NotFoundPage } from './shell/not-found/not-found-page';
import { AppRoutes } from './core/routes';
import { authGuard, guestGuard } from './core/auth/auth.guard';

// The login page stands alone. Every other page lives under the Frame, which requires a session,
// so the side nav and header stay on screen. Feature pages are lazy-loaded with loadComponent.
export const routes: Routes = [
  {
    path: 'login',
    component: LoginPage,
    title: 'Log in',
    canActivate: [guestGuard],
  },
  {
    path: '',
    component: Frame,
    canActivate: [authGuard],
    children: [
      {
        path: AppRoutes.Dashboard,
        title: 'Dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard-page').then((m) => m.DashboardPage),
      },
      {
        path: AppRoutes.Chart,
        title: 'Chart',
        loadComponent: () => import('./features/chart/pages/chart-page').then((m) => m.ChartPage),
      },
      {
        path: AppRoutes.Employees,
        title: 'Employees',
        loadComponent: () =>
          import('./features/employee/pages/employee-page').then((m) => m.EmployeePage),
      },
      {
        path: AppRoutes.Customers,
        title: 'Customers',
        loadComponent: () =>
          import('./features/customer/pages/customer-page').then((m) => m.CustomerPage),
      },
      { path: '**', component: NotFoundPage, title: 'Page not found' },
    ],
  },
];
