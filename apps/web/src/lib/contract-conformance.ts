/* eslint-disable @typescript-eslint/no-unused-vars */
/**
 * COMPILE-TIME CONTRACT GUARD — this file emits no runtime code.
 *
 * The `@fulfilment-anz-picking-app-shell/auth` remote has two independent
 * representations in this workspace:
 *
 *   1. The TYPE contract  → `libs/picking/types/src/remotes.d.ts`
 *      (resolved by the `@fulfilment-anz-picking-app-shell/auth` `paths` entry
 *       in `tsconfig.base.json`; this is what every consumer type-checks against).
 *   2. The IMPLEMENTATION → this library (`libs/shared/auth`)
 *      (bundled as the Module Federation `shared` fallback that runs when the
 *       host app-shell is not present — see `apps/picking/webpack.dev.config.ts`).
 *
 * Consumers compile against (1) but execute (2). If the two drift, the type
 * checker stays green while the app breaks at runtime. The assertions below
 * fail `nx typecheck shared-auth` the moment the implementation stops matching
 * the published contract, so drift is caught in CI instead of in production.
 *
 * If a change here fails to compile, reconcile the implementation in
 * `./auth-store.ts` / `./dev-auth.ts` with the contract in
 * `libs/picking/types/src/remotes.d.ts` (or update both together, deliberately).
 */
import type * as Contract from '@fulfilment-anz-picking-app-shell/auth';
import type * as Impl from '.';

/** Resolves to `true` only when `A` and `B` are the exact same type. */
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

/** Compile error unless `T` is exactly `true`. */
type Expect<T extends true> = T;

/* ---- Data shapes: must match exactly (catches added/removed/renamed fields) ---- */
type _UserContext = Expect<Equal<Impl.UserContext, Contract.UserContext>>;
type _UserProfile = Expect<Equal<Impl.UserProfile, Contract.UserProfile>>;
type _Credentials = Expect<Equal<Impl.Credentials, Contract.Credentials>>;
type _AuthState = Expect<Equal<Impl.AuthState, Contract.AuthState>>;
type _AuthActions = Expect<Equal<Impl.AuthActions, Contract.AuthActions>>;
type _AuthStore = Expect<Equal<Impl.AuthStore, Contract.AuthStore>>;

/* ---- Functions & constants: implementation signature must match the contract ---- */
type _useAuthStore = Expect<Equal<typeof Impl.useAuthStore, typeof Contract.useAuthStore>>;
type _selectIsAuthenticated = Expect<Equal<typeof Impl.selectIsAuthenticated, typeof Contract.selectIsAuthenticated>>;
type _selectUserContext = Expect<Equal<typeof Impl.selectUserContext, typeof Contract.selectUserContext>>;
type _getUserContext = Expect<Equal<typeof Impl.getUserContext, typeof Contract.getUserContext>>;
type _seedDevAuth = Expect<Equal<typeof Impl.seedDevAuth, typeof Contract.seedDevAuth>>;
type _DEV_AUTH_DEFAULTS = Expect<Equal<typeof Impl.DEV_AUTH_DEFAULTS, typeof Contract.DEV_AUTH_DEFAULTS>>;

/* ---- Store instance: the concrete store must satisfy the contract's API surface ---- */
type _authStoreSatisfiesApi = Expect<
  typeof Impl.authStore extends Contract.AuthStoreApi ? true : false
>;
