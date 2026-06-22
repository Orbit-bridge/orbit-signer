import { Connection, Keypair, VersionedTransaction } from '@solana/web3.js';
import bs58 from 'bs58';
import { config } from '../config.js';
import type { UnsignedSolanaTransaction, BroadcastResult } from '../types.js';

export class SolanaSignerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SolanaSignerError';
  }
}

export function getSolanaKeypair(): Keypair {
  const privateKey = config.SOLANA_PRIVATE_KEY;
  if (!privateKey) throw new SolanaSignerError('ORBIT_SIGNER_SOLANA_PRIVATE_KEY is not configured');
  try {
    return Keypair.fromSecretKey(bs58.decode(privateKey));
  } catch {
    throw new SolanaSignerError('Invalid Solana private key — must be base58-encoded');
  }
}

export function getSolanaAddress(): string {
  return getSolanaKeypair().publicKey.toBase58();
}

export async function signAndBroadcastSolana(tx: UnsignedSolanaTransaction): Promise<BroadcastResult> {
  const keypair = getSolanaKeypair();
  const connection = new Connection(config.SOLANA_RPC_URL, 'confirmed');

  const txBytes = Buffer.from(tx.serializedTransactionBase64, 'base64');
  const transaction = VersionedTransaction.deserialize(txBytes);
  transaction.sign([keypair]);

  const signature = await connection.sendTransaction(transaction);

  return { chainFamily: 'SOLANA', txHash: signature };
}
