import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser } from './authStorage';

export interface AppState {
  user: AuthUser | null;
}

// Starts logged out. main.tsx restores the saved login through createAppStore's preloadedState.
const initialState: AppState = { user: null };

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser | null>) {
      state.user = action.payload;
    },
  },
});

export const { setUser } = appSlice.actions;
export default appSlice.reducer;
