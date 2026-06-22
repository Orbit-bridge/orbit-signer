import { Keypair, Transaction, Horizon } from '@stellar/stellar-sdk';
import { config } from '../config.js';
import type { UnsignedStellarTransaction, BroadcastResult } from '../types.js';

export class StellarSignerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StellarSignerError';
  }
}

export function getStellarKeypair(): Keypair {
  const secretKey = config.STELLAR_SECRET_KEY;
  if (!secretKey) throw new StellarSignerError('ORBIT_SIGNER_STELLAR_SECRET_KEY is not configured');
  try {
    return Keypair.fromSecret(secretKey);
  } catch {
    throw new StellarSignerError('Invalid Stellar secret key — must be a valid S... Stellar secret');
  }
}

export function getStellarAddress(): string {
  return getStellarKeypair().publicKey();
}

export async function signAndBroadcastStellar(tx: UnsignedStellarTransaction): Promise<BroadcastResult> {
  const keypair = getStellarKeypair();
  const networkPassphrase = tx.networkPassphrase ?? config.STELLAR_NETWORK_PASSPHRASE;

  const transaction = new Transaction(tx.serializedTransactionXdr, networkPassphrase);
  transaction.sign(keypair);

  const server = new Horizon.Server(config.STELLAR_HORIZON_URL);
  const result = await server.submitTransaction(transaction);

  return {
    chainFamily: 'STELLAR',
    txHash: result.hash,
    explorerUrl: `https://stellar.expert/explorer/public/tx/${result.hash}`,
  };
}
