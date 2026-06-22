import { getEvmAddress } from './signers/evm.js';
import { getStellarAddress } from './signers/stellar.js';
import { getSolanaAddress } from './signers/solana.js';
import type { WalletInfo } from './types.js';

export function getConfiguredWallets(): WalletInfo[] {
  const wallets: WalletInfo[] = [];

  try {
    wallets.push({ chainFamily: 'EVM', address: getEvmAddress(), walletId: 'evm-default', configured: true });
  } catch {
    wallets.push({ chainFamily: 'EVM', address: '', walletId: 'evm-default', configured: false });
  }

  try {
    wallets.push({ chainFamily: 'STELLAR', address: getStellarAddress(), walletId: 'stellar-default', configured: true });
  } catch {
    wallets.push({ chainFamily: 'STELLAR', address: '', walletId: 'stellar-default', configured: false });
  }

  try {
    wallets.push({ chainFamily: 'SOLANA', address: getSolanaAddress(), walletId: 'solana-default', configured: true });
  } catch {
    wallets.push({ chainFamily: 'SOLANA', address: '', walletId: 'solana-default', configured: false });
  }

  return wallets;
}

export function hasAnyConfiguredWallet(): boolean {
  return getConfiguredWallets().some((w) => w.configured);
}
