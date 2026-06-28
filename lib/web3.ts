export type Web3Capability = {
  walletAuth: () => Promise<{ ok: boolean; provider?: string; message?: string }>;
  identityService: () => Promise<{ ok: boolean; verified?: boolean; message?: string }>;
  rewardService: () => Promise<{ ok: boolean; message?: string }>;
  transactionService: () => Promise<{ ok: boolean; message?: string }>;
  futureEscrow: () => Promise<{ ok: boolean; message?: string }>;
};

export const createWeb3Capability = (): Web3Capability => ({
  walletAuth: async () => ({ ok: true, provider: "disabled", message: "Wallet auth not enabled" }),
  identityService: async () => ({ ok: true, verified: false, message: "World App identity not enabled" }),
  rewardService: async () => ({ ok: true, message: "Rewards layer disabled" }),
  transactionService: async () => ({ ok: true, message: "On-chain transactions disabled" }),
  futureEscrow: async () => ({ ok: true, message: "Escrow not enabled" }),
});
