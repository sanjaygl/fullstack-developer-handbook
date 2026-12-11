import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { provideStore } from '@ngrx/store';

import { routes } from './app.routes';
import { tokenInterceptor } from './auth/token.interceptor';
import { SessionService } from './core/auth/session.service';
import { provideChartFeature } from './features/chart/chart.providers';
import { provideCustomerFeature } from './features/customer/customer.providers';

// Single-page app: no server rendering and no hydration, matching the React learning app.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withXhr(), withInterceptors([tokenInterceptor])),
    // NgRx: the root store, then each feature registers its own slice and effects.
    provideStore(),
    provideChartFeature(),
    provideCustomerFeature(),
    // Restore a saved session and start its inactivity timer before the first navigation.
    provideAppInitializer(() => {
      inject(SessionService);
    }),
  ],
};
