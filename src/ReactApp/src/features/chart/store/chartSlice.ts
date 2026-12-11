import { createSlice } from '@reduxjs/toolkit';
import {
  loadChartStart,
  loadChartSuccess,
  loadChartFailure,
} from './chartActions';
import type { ChartPoint } from '../model/chartTypes';

export interface ChartState {
  isLoading: boolean;
  error: string | null;
  data: ChartPoint[];
}

const initialState: ChartState = {
  isLoading: false,
  error: null,
  data: [],
};

const chartSlice = createSlice({
  name: 'chart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadChartStart, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadChartSuccess, (state, action) => {
        state.isLoading = false;
        state.data = action.payload;
      })
      .addCase(loadChartFailure, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export default chartSlice.reducer;
