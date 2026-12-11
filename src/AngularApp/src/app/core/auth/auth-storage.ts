// The logged-in user is kept in sessionStorage so it survives a refresh in the same tab.
// This is a learning simplification: a real app would use an identity provider and tokens.
export interface AuthUser {
  name: string;
}

export const AUTH_STORAGE_KEY = 'authUser';

export const loadAuth = (): AuthUser | null => {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
};

// Called from the session service, never from a component, so the signal stays the only state.
export const saveAuth = (user: AuthUser | null): void => {
  try {
    if (user) {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Storage can be unavailable (private mode); the in-memory state still updates.
  }
};
