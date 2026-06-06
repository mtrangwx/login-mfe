import { join } from 'path';
import { composePlugins, withNx } from '@nx/webpack';
import { withReact } from '@nx/react';
import { withModuleFederation } from '@nx/module-federation/webpack.js';

import baseConfig from './module-federation.config';

const config = {
  ...baseConfig,
};

// Nx plugins for webpack to build config object from Nx options and context.
/**
 * DTS Plugin is disabled in Nx Workspaces as Nx already provides Typing support Module Federation
 * The DTS Plugin can be enabled by setting dts: true
 * Learn more about the DTS Plugin here: https://module-federation.io/configure/dts.html
 */
export default composePlugins(
  withNx(),
  withReact(),
  withModuleFederation(config, { dts: false }),
  // The `@fulfilment-anz-picking-app-shell/auth` specifier is host-owned: its
  // *types* come from the ambient `remotes.d.ts` contract, but it is not a real
  // package, so webpack can't resolve it on its own. Alias it to the local
  // fallback implementation. At runtime the shared singleton (declared in
  // `module-federation.config.ts`) means the host's instance wins; this alias
  // only backs the standalone-dev fallback.
  (webpackConfig) => {
    webpackConfig.resolve ??= {};
    webpackConfig.resolve.alias = {
      ...webpackConfig.resolve.alias,
      '@fulfilment-anz-picking-app-shell/auth': join(
        __dirname,
        'src/lib/auth-store.ts'
      ),
    };
    return webpackConfig;
  }
);
