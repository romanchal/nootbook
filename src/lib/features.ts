/**
 * Feature flags for staged product rollout.
 *
 * Marketplace (/tasks, /earner) and Wallet (/wallet) are separated from the
 * active Academic Library surface by default and can be re-enabled by setting
 * NEXT_PUBLIC_ENABLE_MARKETPLACE_WALLET="true".
 */
export const isMarketplaceWalletEnabled =
  process.env.NEXT_PUBLIC_ENABLE_MARKETPLACE_WALLET === "true";
