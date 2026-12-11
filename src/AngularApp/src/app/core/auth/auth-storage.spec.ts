import { AUTH_STORAGE_KEY, loadAuth, saveAuth } from './auth-storage';

describe('auth storage', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => sessionStorage.clear());

  it('returns null when nothing is saved', () => {
    expect(loadAuth()).toBeNull();
  });

  it('round-trips a saved user', () => {
    saveAuth({ name: 'Demo user' });
    expect(loadAuth()).toEqual({ name: 'Demo user' });
  });

  it('removes the saved user when saving null', () => {
    saveAuth({ name: 'Demo user' });
    saveAuth(null);
    expect(sessionStorage.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(loadAuth()).toBeNull();
  });

  it('treats unreadable stored data as logged out', () => {
    sessionStorage.setItem(AUTH_STORAGE_KEY, '{not json');
    expect(loadAuth()).toBeNull();
  });
});
