export type ChainFamily = 'EVM' | 'STELLAR' | 'SOLANA';

export interface UnsignedEvmTransaction {
  chainFamily: 'EVM';
  chainId: number;
  to: string;
  data?: string;
  value?: string;
  from?: string;
  nonce?: number;
  gasLimit?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  walletId?: string;
}

export interface UnsignedStellarTransaction {
  chainFamily: 'STELLAR';
  serializedTransactionXdr: string;
  networkPassphrase?: string;
  walletId?: string;
}

export interface UnsignedSolanaTransaction {
  chainFamily: 'SOLANA';
  serializedTransactionBase64: string;
  walletId?: string;
}

export type UnsignedTransaction =
  | UnsignedEvmTransaction
  | UnsignedStellarTransaction
  | UnsignedSolanaTransaction;

export interface BroadcastResult {
  chainFamily: ChainFamily;
  txHash: string;
  explorerUrl?: string;
}

export interface WalletInfo {
  chainFamily: ChainFamily;
  address: string;
  walletId: string;
  configured: boolean;
}
