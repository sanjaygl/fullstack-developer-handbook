import type { ReactNode } from 'react';
import './App.css';

interface AppProps {
  isAuthenticated: boolean;
  onLogin: () => void;
  children: ReactNode;
}

// Presentational application shell. Route/container composition belongs to AppContainer.
export default function App({ isAuthenticated, onLogin, children }: AppProps) {
  if (!isAuthenticated) {
    return (
      <div className="login-page">
        <button type="button" className="login-button" onClick={onLogin}>
          Log in (placeholder)
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
