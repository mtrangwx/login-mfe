declare module '@fulfilment-anz-picking-app-shell/auth' {

  /** Authenticated user details, shaped for a remote's `userContext`. */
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
  /** Credentials captured by the host login flow. */
  export interface Credentials {
    storeNumber: string;
    username: string;
  }

  /** Serialisable slice of the auth store. */
  export interface AuthState {
    user: UserProfile | null;
    storeNumber: string;
    username: string;
    isAuthenticated: boolean;
    token: string;
    /** True while a sign-in request is in flight. */
    isAuthenticating: boolean;
    /** Last sign-in failure message, or `null` when there is none. */
    authError: string | null;
  }

  /** Imperative actions exposed by the auth store. */
  export interface AuthActions {
    signIn: (credentials: Credentials) => Promise<void>;
    signOut: () => void;
    hasRole: (role: string) => boolean;
    hasPermission: (permission: string) => boolean;
    setStoreNumber: (storeNumber: string) => void;
    setToken: (token: string) => void;
    setUsername: (username: string) => void;
    setUser: (user: UserProfile | null) => void;
  }

  /** Full store value: state + actions. */
  export type AuthStore = AuthState & AuthActions;

  /** Minimal vanilla Zustand store API surface (matches `zustand`'s `StoreApi`). */
  export interface AuthStoreApi {
    getState: () => AuthStore;
    // Mirrors zustand v5's overloaded `setState`: a partial update keeps the
    // rest of the state (`replace` omitted/`false`), while `replace: true`
    // requires the *full* next state.
    setState: {
      (
        partial:
          | AuthStore
          | Partial<AuthStore>
          | ((state: AuthStore) => AuthStore | Partial<AuthStore>),
        replace?: false,
      ): void;
      (
        state: AuthStore | ((state: AuthStore) => AuthStore),
        replace: true,
      ): void;
    };
    subscribe: (listener: (state: AuthStore, prevState: AuthStore) => void) => () => void;
  }

  /** The shared singleton store instance (imperative access). */
  export const authStore: AuthStoreApi;

  /** React hook binding for the shared store. Pass a selector to subscribe to a slice. */
  export function useAuthStore<T>(selector: (state: AuthStore) => T): T;

  /** Selector → whether the session is authenticated. */
  export function selectIsAuthenticated(state: AuthStore): boolean;

  /** Selector → the remote-friendly `UserContext`. */
  export function selectUserContext(state: AuthStore): UserContext;

  /** Imperative read of the current `UserContext` (non-React callers). */
  export function getUserContext(): UserContext;

  /** Default mock credentials used when a remote runs standalone (dev only). */
  export const DEV_AUTH_DEFAULTS: Credentials;

  /**
   * Seed the shared store with mock credentials for running a remote standalone
   * (without the host). No-op in production / when already authenticated.
   * Returns whether the store was seeded.
   */
  export function seedDevAuth(overrides?: Partial<Credentials>): boolean;
}
