import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { loadChartEffect } from './store/chart.effects';
import { chartFeature } from './store/chart.reducer';

// Registers the chart slice and its effect. Used by app.config so every page can read the chart state.
export const provideChartFeature = (): EnvironmentProviders =>
  makeEnvironmentProviders([provideState(chartFeature), provideEffects({ loadChartEffect })]);
