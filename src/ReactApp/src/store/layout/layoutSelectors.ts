import type { RootState } from '../index';

export const selectIsSideNavOpen = (state: RootState) =>
  state.layout.isSideNavOpen;
