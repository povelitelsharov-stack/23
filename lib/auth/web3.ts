export type Web3ProviderConfig = {
  providerName: string;
  network: string;
};

export const connectWeb3Wallet = async (config: Web3ProviderConfig) => {
  return {
    success: false,
    message: "Web3 wallet integration stub: implement wallet provider interaction later.",
    provider: config.providerName,
    network: config.network,
  };
};

export const disconnectWeb3Wallet = async () => {
  return {
    success: false,
    message: "Web3 wallet disconnect stub.",
  };
};
