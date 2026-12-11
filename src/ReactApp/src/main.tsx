import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { createAppStore } from './store/index';
import { loadAuth } from './store/app/authStorage';
import './index.css';
import AppContainer from './containers/App/AppContainer';

// Restore the saved login before the first render, so the store starts in the right state.
const store = createAppStore({ app: { user: loadAuth() } });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppContainer />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
