import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store/index';
import { setUser } from '../../store/app/appSlice';
import { saveAuth, type AuthUser } from '../../store/app/authStorage';
import App from '../../components/App/App';
import FrameContainer from '../Frame/FrameContainer';

// The session ends after this long without mouse or keyboard activity.
const SESSION_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_EVENTS = [
  'mousemove',
  'keydown',
  'pointerdown',
  'touchstart',
  'wheel',
  'scroll',
] as const;
// Capture lets scroll events from nested scrollable areas reach the window; they do not bubble.
const ACTIVITY_OPTIONS: AddEventListenerOptions = {
  capture: true,
  passive: true,
};

// Composes the application shell and authenticated frame; the UI component stays props-only.
export default function AppContainer() {
  const dispatch = useDispatch<AppDispatch>();

  const user = useSelector((state: RootState) => state.app.user);

  const onLogin = useCallback(() => {
    const demoUser: AuthUser = { name: 'Demo user' };
    saveAuth(demoUser);
    dispatch(setUser(demoUser));
  }, [dispatch]);

  const onLogout = useCallback(() => {
    saveAuth(null);
    dispatch(setUser(null));
  }, [dispatch]);

  // Inactivity timeout: every activity event restarts the countdown. Runs only while logged in.
  useEffect(() => {
    if (!user) return;

    let timer = window.setTimeout(onLogout, SESSION_TIMEOUT_MS);
    const restartTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(onLogout, SESSION_TIMEOUT_MS);
    };

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, restartTimer, ACTIVITY_OPTIONS),
    );
    return () => {
      window.clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, restartTimer, ACTIVITY_OPTIONS),
      );
    };
  }, [user, onLogout]);

  return (
    <App isAuthenticated={user !== null} onLogin={onLogin}>
      <FrameContainer onLogout={onLogout} />
    </App>
  );
}
