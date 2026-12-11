import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { customerEffects } from './store/customer.effects';
import { customerReducer } from './store/customer.reducer';

// Registers the customer slice under 'customer' and its effects. Used by app.config.
export const provideCustomerFeature = (): EnvironmentProviders =>
  makeEnvironmentProviders([
    provideState('customer', customerReducer),
    provideEffects(customerEffects),
  ]);
