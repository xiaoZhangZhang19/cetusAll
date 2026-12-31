import { env } from './env.js';

import type { SuiNetwork } from './env.js';

/**
 * Built-in JSON-RPC endpoints.
 *
 * Official fullnodes and PublicNode have both dropped JSON-RPC (they only
 * answer gRPC / GraphQL now). Mainnet points at a third-party node that still
 * speaks JSON-RPC, so a fresh clone works without any .env setup.
 */
const DEFAULT_RPC_ENDPOINTS: Record<SuiNetwork, string> = {
  mainnet: 'https://mainnet.suiet.app',
  testnet: 'https://sui-testnet-rpc.publicnode.com',
  devnet: 'https://fullnode.devnet.sui.io:443',
  localnet: 'http://127.0.0.1:9000'
};

export const GRPC_ENDPOINTS: Record<SuiNetwork, string> = {
  mainnet: 'https://fullnode.mainnet.sui.io:443',
  testnet: 'https://fullnode.testnet.sui.io:443',
  devnet: 'https://fullnode.devnet.sui.io:443',
  localnet: 'http://127.0.0.1:9000'
};

/** Hosts that no longer answer JSON-RPC requests; overrides pointing here are ignored. */
const DEPRECATED_RPC_HOSTS = new Set([
  'fullnode.mainnet.sui.io',
  'fullnode.testnet.sui.io',
  'rpc.mainnet.sui.io',
  'sui-rpc.publicnode.com',
  'sui.publicnode.com'
]);

let deprecationWarned = false;

function isDeprecatedEndpoint(url: string): boolean {
  try {
    return DEPRECATED_RPC_HOSTS.has(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function resolveRpcUrl(): string {
  const fallbackUrl = DEFAULT_RPC_ENDPOINTS[env.network];
  const overrideUrl = env.rpcUrl;

  if (!overrideUrl) {
    return fallbackUrl;
  }

  if (isDeprecatedEndpoint(overrideUrl)) {
    if (!deprecationWarned) {
      deprecationWarned = true;
      console.warn(
        `[config] SUI_RPC_URL=${overrideUrl} has deprecated JSON-RPC support; ` +
          `falling back to ${fallbackUrl}. Remove SUI_RPC_URL from .env to silence this.`
      );
    }
    return fallbackUrl;
  }

  return overrideUrl;
}

export { DEFAULT_RPC_ENDPOINTS };
