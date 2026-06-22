import 'dotenv/config';

function normalizePrivateKey(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.startsWith('0x') ? trimmed : `0x${trimmed}`;
}

function normalizeString(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed || null;
}

export const config = {
  get TRANSPORT() {
    return normalizeString(process.env.ORBIT_SIGNER_TRANSPORT) === 'http' ? 'http' : 'stdio';
  },
  get PORT() {
    return parseInt(process.env.ORBIT_SIGNER_PORT ?? '3001', 10);
  },
  get HOST() {
    return normalizeString(process.env.ORBIT_SIGNER_HOST) ?? '127.0.0.1';
  },

  // EVM — supports up to 3 named wallets
  get EVM_PRIVATE_KEY() {
    return normalizePrivateKey(process.env.ORBIT_SIGNER_EVM_PRIVATE_KEY);
  },
  get EVM_RPC_URL() {
    return normalizeString(process.env.ORBIT_SIGNER_EVM_RPC_URL);
  },

  // Stellar
  get STELLAR_SECRET_KEY() {
    return normalizeString(process.env.ORBIT_SIGNER_STELLAR_SECRET_KEY);
  },
  get STELLAR_HORIZON_URL() {
    return normalizeString(process.env.ORBIT_SIGNER_STELLAR_HORIZON_URL)
      ?? 'https://horizon.stellar.org';
  },
  get STELLAR_NETWORK_PASSPHRASE() {
    return normalizeString(process.env.ORBIT_SIGNER_STELLAR_NETWORK_PASSPHRASE)
      ?? 'Public Global Stellar Network ; September 2015';
  },

  // Solana
  get SOLANA_PRIVATE_KEY() {
    return normalizeString(process.env.ORBIT_SIGNER_SOLANA_PRIVATE_KEY);
  },
  get SOLANA_RPC_URL() {
    return normalizeString(process.env.ORBIT_SIGNER_SOLANA_RPC_URL)
      ?? 'https://api.mainnet-beta.solana.com';
  },
};
