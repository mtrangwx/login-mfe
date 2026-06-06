import { createStore, useStore } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

/**
 * Authenticated user details, shaped to match the `userContext` that remote
 * MFEs (e.g. `picking`) expect in their `sharedGlobalState`.
 */
export interface UserContext {
  userName: string;
  branchNo: string;
}

export interface UserProfile extends UserContext {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
  features: string[];
}

/** The credentials captured by the host login flow. */
export interface Credentials {
  storeNumber: string;
  username: string;
}

/** Serialisable slice of the auth store. */
export interface AuthState {
  storeNumber: string;
  username: string;
  token: string;
  isAuthenticated: boolean;
  user: UserProfile | null;
  /** True while a {@link AuthActions.signIn} request is in flight. */
  isAuthenticating: boolean;
  /** Last sign-in failure message, or `null` when there is none. */
  authError: string | null;
}

/** Imperative actions exposed by the auth store. */
export interface AuthActions {
  /**
   * Authenticate the session by calling the auth endpoint with the supplied
   * credentials. Resolves once the request settles; on success the session is
   * marked authenticated and the user profile/token are populated, on failure
   * `authError` is set and the session stays unauthenticated.
   */
  signIn: (credentials: Credentials) => Promise<void>;
  /** Clear the session. */
  signOut: () => void;
  /** Update the store number without changing the auth status. */
  setStoreNumber: (storeNumber: string) => void;
  /** Update the username without changing the auth status. */
  setUsername: (username: string) => void;
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
  setUser: (user: UserProfile | null) => void;
  setToken: (token: string) => void;
}

export type AuthStore = AuthState & AuthActions;

const STORAGE_KEY = 'anzPicking.auth';

/**
 * Endpoint hit to authenticate a session. A real backend would expose a
 * `POST /auth/login` that takes the credentials and returns a token + profile;
 * the dev/mock build serves a static profile document, so we `GET` it and
 * synthesise the token client-side.
 */
const AUTH_ENDPOINT = './assets/me.json';

const initialState: AuthState = {
  storeNumber: '',
  username: '',
  token: '',
  isAuthenticated: false,
  user: null,
  isAuthenticating: false,
  authError: null,
};

/**
 * Persist to `sessionStorage` in the browser, falling back to an in-memory
 * map in non-browser environments (SSR, Jest's `node` test environment).
 */
const resolveStorage = (): StateStorage => {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    return window.sessionStorage;
  }

  const memory = new Map<string, string>();
  return {
    getItem: (name) => memory.get(name) ?? null,
    setItem: (name, value) => {
      memory.set(name, value);
    },
    removeItem: (name) => {
      memory.delete(name);
    },
  };
};

/**
 * The single source of truth for auth state across the host and every remote
 * MFE. This is a *vanilla* Zustand store created once at module scope; because
 * the `@fulfilment-anz-picking-app-shell/auth` module is shared as a Module
 * Federation singleton, every federated app resolves to this same instance.
 *
 * - The host writes to it (`signIn`, `signOut`, …).
 * - Remotes read from it via the `useAuthStore` hook below.
 */
export const authStore = createStore<AuthStore>()(
  persist(
    (set) => ({
      ...initialState,
      signIn: async ({ storeNumber, username }) => {
        const trimmedStore = storeNumber.trim();
        const trimmedUser = username.trim();

        if (trimmedStore.length === 0 || trimmedUser.length === 0) {
          set({
            isAuthenticated: false,
            isAuthenticating: false,
            authError: 'Store number and username are required.',
          });
          return;
        }

        set({ isAuthenticating: true, authError: null });

        try {
          // A real backend would be `POST AUTH_ENDPOINT` with the credentials
          // in the body; the mock serves a static profile via GET.
          const response = await fetch(AUTH_ENDPOINT, {
            headers: { Accept: 'application/json' },
          });
          if (!response.ok) {
            throw new Error(`Authentication failed (${response.status}).`);
          }

          const profile = (await response.json()) as UserProfile;
          const user: UserProfile = {
            ...profile,
            userName: trimmedUser,
            branchNo: trimmedStore,
          };

          set({
            storeNumber: trimmedStore,
            username: trimmedUser,
            user,
            token: `mock-jwt-token-${profile.id}`,
            isAuthenticated: true,
            isAuthenticating: false,
            authError: null,
          });
        } catch (error) {
          set({
            isAuthenticated: false,
            isAuthenticating: false,
            authError: error instanceof Error ? error.message : 'Authentication failed.',
          });
        }
      },
      signOut: () => set({ ...initialState }),
      setStoreNumber: (storeNumber) => set({ storeNumber }),
      setUsername: (username) => set({ username }),
      hasRole: (role): boolean => {
        const state = authStore.getState();
        return state.user ? state.user.roles.includes(role) : false;
      },
      hasPermission: (permission): boolean => {
        const state = authStore.getState();
        return state.user ? state.user.permissions.includes(permission) : false;
      },
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(resolveStorage),
      // Never persist action functions — only the serialisable state.
      partialize: ({ storeNumber, username, isAuthenticated, user, token }) => ({
        storeNumber,
        username,
        isAuthenticated,
        user,
        token,
      }),
    }
  )
);

/**
 * React hook binding for the shared auth store. Pass a selector to subscribe to
 * a slice and avoid unnecessary re-renders.
 *
 * @example
 * const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
 */
export function useAuthStore<T>(selector: (state: AuthStore) => T): T {
  return useStore(authStore, selector);
}

/* ----------------------------- selectors ----------------------------- */

export const selectIsAuthenticated = (state: AuthStore): boolean => state.isAuthenticated;

export const selectUserContext = (state: AuthStore): UserContext => ({
  userName: state.username,
  branchNo: state.storeNumber,
});

/** Imperative accessor for the current user context (non-React callers). */
export const getUserContext = (): UserContext => selectUserContext(authStore.getState());
