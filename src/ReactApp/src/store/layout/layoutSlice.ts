import { createSlice } from '@reduxjs/toolkit';

export interface LayoutState {
  isSideNavOpen: boolean;
}

const layoutSlice = createSlice({
  name: 'layout',
  initialState: { isSideNavOpen: false } as LayoutState,
  reducers: {
    toggleSideNav(state) {
      state.isSideNavOpen = !state.isSideNavOpen;
    },
  },
});

export const { toggleSideNav } = layoutSlice.actions;
export default layoutSlice.reducer;
