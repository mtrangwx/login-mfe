import { authStore, type Credentials } from './auth-store';

/**
 * Default mock credentials used when a remote MFE runs standalone (without the
 * host). Override per-remote as needed.
 */
export const DEV_AUTH_DEFAULTS: Credentials = {
  storeNumber: '1010',
  username: 'dev.user',
};

/**
 * Seed the shared auth store with mock {@link Credentials} so auth-gated screens
 * render when a remote MFE is served standalone (i.e. the host is NOT running to
 * provide the shared AuthState singleton).
 *
 * Call this from the remote's **standalone bootstrap only** — the host loads the
 * remote's exposed `./App`, not the remote's `main.ts`/`bootstrap`, so this never
 * runs when the remote is embedded in the host. It is also a no-op in production
 * builds as a second line of defence.
 *
 * @param overrides Partial credentials to merge over {@link DEV_AUTH_DEFAULTS}.
 * @returns `true` if the store was seeded, `false` if skipped (production or
 *   already authenticated).
 */
export function seedDevAuth(overrides: Partial<Credentials> = {}): boolean {
  if (process.env['NODE_ENV'] === 'production') {
    return false;
  }

  // Don't clobber an existing session (e.g. after a hot reload that rehydrated
  // from sessionStorage).
  if (authStore.getState().isAuthenticated) {
    return false;
  }

  // Seed the mock session directly rather than via `signIn` — seeding is
  // synchronous and must not depend on the auth endpoint being reachable when
  // a remote runs standalone.
  authStore.setState({
    storeNumber: overrides.storeNumber ?? DEV_AUTH_DEFAULTS.storeNumber,
    username: overrides.username ?? DEV_AUTH_DEFAULTS.username,
    isAuthenticated: true,
    isAuthenticating: false,
    authError: null,
  });

  return true;
}
