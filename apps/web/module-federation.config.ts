import { ModuleFederationConfig } from '@nx/module-federation';

const config: ModuleFederationConfig = {
  name: 'web',
  exposes: {
    './Module': './src/remote-entry.ts',
  },
  // The auth store is owned by the host app shell and must resolve to ONE
  // instance across the host and every remote. It is neither an npm package
  // nor an Nx workspace library, so Nx's project graph never discovers it and
  // the `shared` function below is never invoked for it. `additionalShared` is
  // the supported way to register a share that isn't in the graph.
  //
  // `singleton: true` means the host's instance wins at runtime (the host
  // populates the share scope before loading this remote). The local fallback
  // — resolved via the webpack alias in `webpack.config.ts` — only loads when
  // this remote runs standalone (no host), e.g. seeded by `seedDevAuth()`.
  additionalShared: [
    [
      '@fulfilment-anz-picking-app-shell/auth',
      {
        singleton: true,
        strictVersion: false,
        requiredVersion: false,
        eager: false,
      },
    ],
  ],
  shared: (libraryName, sharedConfig) => {
    const singletons = [
      'react',
      'react-dom',
      'react-router-dom',
      // Share the state engine as singleton so the host and every remote MFE
      // resolve to ONE Zustand store instance. The host writes AuthState;
      // remotes read it via `useAuthStore`.
      'zustand',
    ];
    if (singletons.includes(libraryName)) {
      return { ...sharedConfig, singleton: true, strictVersion: false, eager: true };
    }
    return sharedConfig;
  },
  disableNxRuntimeLibraryControlPlugin: true,
};

/**
 * Nx requires a default export of the config to allow correct resolution of the module federation graph.
 **/
export default config;
