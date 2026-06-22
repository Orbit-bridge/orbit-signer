import { createWalletClient, createPublicClient, http, privateKeyToAccount } from 'viem';
import { config } from '../config.js';
import type { UnsignedEvmTransaction, BroadcastResult } from '../types.js';

export class EvmSignerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EvmSignerError';
  }
}

export function getEvmAccount() {
  const key = config.EVM_PRIVATE_KEY;
  if (!key) throw new EvmSignerError('ORBIT_SIGNER_EVM_PRIVATE_KEY is not configured');
  return privateKeyToAccount(key as `0x${string}`);
}

export function getEvmAddress(): string {
  return getEvmAccount().address;
}

export async function signAndBroadcastEvm(tx: UnsignedEvmTransaction): Promise<BroadcastResult> {
  const rpcUrl = config.EVM_RPC_URL;
  if (!rpcUrl) throw new EvmSignerError('ORBIT_SIGNER_EVM_RPC_URL is not configured');

  const account = getEvmAccount();
  const transport = http(rpcUrl);

  const walletClient = createWalletClient({ account, transport });

  const hash = await walletClient.sendTransaction({
    to: tx.to as `0x${string}`,
    data: (tx.data ?? undefined) as `0x${string}` | undefined,
    value: tx.value !== undefined ? BigInt(tx.value) : undefined,
    nonce: tx.nonce,
    gas: tx.gasLimit !== undefined ? BigInt(tx.gasLimit) : undefined,
    maxFeePerGas: tx.maxFeePerGas !== undefined ? BigInt(tx.maxFeePerGas) : undefined,
    maxPriorityFeePerGas: tx.maxPriorityFeePerGas !== undefined ? BigInt(tx.maxPriorityFeePerGas) : undefined,
    chain: null,
  });

  return { chainFamily: 'EVM', txHash: hash };
}
