# Login flow: how the files connect

The demo has no server login. Clicking "Log in" does not send an HTTP request. It saves a placeholder user to sessionStorage and to the Redux store, and the screen switches from the login page to the app. This document traces that path file by file, so you can see what each file owns.

## Files involved

| File | Role in login |
|---|---|
| `src/main.tsx` | Reads the saved user at startup and creates the store with it |
| `src/store/index.ts` | `createAppStore` puts the preloaded user into the `app` slice |
| `src/store/app/appSlice.ts` | Holds `user` in Redux and defines the `setUser` action |
| `src/store/app/authStorage.ts` | Defines the `AuthUser` type and reads/writes sessionStorage |
| `src/containers/App/AppContainer.tsx` | Owns `onLogin`, `onLogout` and the inactivity timer. Decides which screen to show |
| `src/components/App/App.tsx` | Shows the login button when `isAuthenticated` is false. Otherwise it renders its children |
| `src/containers/Frame/FrameContainer.tsx` | Passes `onLogout` down to the frame |
| `src/components/App/Frame/Frame.tsx` | Passes `onLogout` to the header |
| `src/components/App/Frame/Header/Header.tsx` | Passes `onLogout` to the profile menu |
| `src/components/App/Frame/Header/ProfileMenu/ProfileMenu.tsx` | Calls `onLogout()` when the user clicks Log out |

## 1. Startup: restore a saved login

When the page loads, `main.tsx` runs before anything renders.

```
main.tsx
  loadAuth()                         reads sessionStorage key "authUser"
    → AuthUser or null
  createAppStore({ app: { user } }) store/index.ts passes it as preloadedState
    → the app slice starts with that user
```

If no user is saved, the store starts with `user: null` (the initial state in `appSlice.ts`), so the login page shows.

## 2. Login: the user clicks "Log in"

```
App.tsx                 renders <button className="login-button" onClick={onLogin}>
  ↓ onLogin()
AppContainer.tsx        onLogin: builds { name: 'Demo user' }
  → saveAuth(demoUser)  authStorage.ts writes sessionStorage "authUser"
  → dispatch(setUser(demoUser))   appSlice.ts stores it in state.app.user
  ↓ the store changes, and AppContainer re-renders
AppContainer.tsx        isAuthenticated = (user !== null) → true
  → renders <App isAuthenticated={true}> with <FrameContainer> as children
App.tsx                 isAuthenticated is true, so it renders its children
```

`AppContainer` reads the user with `useSelector((state) => state.app.user)`. That is the only place the login state is read to choose the screen, so the rest of the app never needs to check it.

## 3. Staying logged in: the inactivity timer

Also in `AppContainer.tsx`, a `useEffect` runs whenever `user` changes:

```
user is set → useEffect starts
  setTimeout(onLogout, 15 minutes)
  mousemove or keydown → restartTimer() clears and restarts the countdown
user becomes null → useEffect cleanup removes the timer and listeners
```

The effect returns early when there is no user, so no timer runs on the login page.

## 4. Logout: the user clicks "Log out"

```
ProfileMenu.tsx         clicks Log out → onLogout()
  ↓ passed through Header.tsx → Frame.tsx → FrameContainer.tsx
AppContainer.tsx        onLogout: saveAuth(null) removes "authUser" from sessionStorage
                        dispatch(setUser(null)) → state.app.user = null
  ↓ re-render
AppContainer.tsx        isAuthenticated = false → App.tsx shows the login button again
```

The inactivity timer calls the same `onLogout` after 15 minutes with no mouse or keyboard activity, so both routes end in the same state.

## Why the logout callback is passed down

`AppContainer` is the only file that can change the user, so the logout button, which sits deep in the frame, receives `onLogout` as a prop. The frame components only report the click. They never write to storage or the store themselves. This keeps the presentational components free of side effects, which is why the architecture test allows them to be pure.

## Where to change things

- **Different demo user name:** change `{ name: 'Demo user' }` in `AppContainer.tsx`.
- **Different timeout:** change `SESSION_TIMEOUT_MS` in `AppContainer.tsx`.
- **Real login later:** replace `onLogin` with a call to an identity provider, and set the user from its response. The rest of the flow (store, guard in `App.tsx`, logout) stays the same.
- **Storage key:** change `AUTH_STORAGE_KEY` in `authStorage.ts`.

See `architecture.md` (Authentication note) and `app-workflow.puml` (section 2 and section 10) for the same flow in other forms.
