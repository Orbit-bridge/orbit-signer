import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { signAndBroadcastEvm } from './signers/evm.js';
import { signAndBroadcastStellar } from './signers/stellar.js';
import { signAndBroadcastSolana } from './signers/solana.js';
import { getConfiguredWallets, hasAnyConfiguredWallet } from './wallet-registry.js';
import type { UnsignedTransaction } from './types.js';

const unsignedTransactionSchema = z.object({
  chainFamily: z
    .enum(['EVM', 'STELLAR', 'SOLANA'])
    .describe('Chain family for this transaction.'),
  walletId: z
    .string()
    .optional()
    .describe('Wallet selector when multiple wallets are configured for the same family.'),

  // EVM fields
  chainId: z
    .number()
    .int()
    .positive()
    .optional()
    .describe('EVM chain ID. Required for EVM transactions.'),
  to: z
    .string()
    .optional()
    .describe('Destination address. Required for EVM transactions.'),
  data: z
    .string()
    .optional()
    .describe('Calldata hex for EVM contract calls.'),
  value: z
    .string()
    .optional()
    .describe('Value in wei (as decimal string) for EVM transactions.'),
  from: z
    .string()
    .optional()
    .describe('Sender address hint for EVM wallet selection.'),
  nonce: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe('Optional nonce override for EVM transactions.'),
  gasLimit: z
    .string()
    .optional()
    .describe('Optional gas limit override (decimal string).'),
  maxFeePerGas: z
    .string()
    .optional()
    .describe('Optional EIP-1559 max fee per gas (in wei, decimal string).'),
  maxPriorityFeePerGas: z
    .string()
    .optional()
    .describe('Optional EIP-1559 priority fee (in wei, decimal string).'),

  // Stellar fields
  serializedTransactionXdr: z
    .string()
    .optional()
    .describe('Unsigned Stellar transaction XDR envelope.'),
  networkPassphrase: z
    .string()
    .optional()
    .describe('Stellar network passphrase. Defaults to mainnet if omitted.'),

  // Solana fields
  serializedTransactionBase64: z
    .string()
    .optional()
    .describe('Base64-encoded unsigned Solana VersionedTransaction.'),
});

function formatJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

function textResult(data: Record<string, unknown>) {
  return {
    content: [{ type: 'text' as const, text: formatJson(data) }],
    structuredContent: data,
  };
}

export function registerSignerTools(server: McpServer): void {
  server.registerTool(
    'get_wallet_capabilities',
    {
      title: 'Get Wallet Capabilities',
      description: 'Return the locally configured wallets for this signer. Call this first to confirm which chain families are available.',
      inputSchema: {},
    },
    async () => {
      const wallets = getConfiguredWallets();
      return textResult({
        available: hasAnyConfiguredWallet(),
        wallets,
      });
    },
  );

  server.registerTool(
    'get_accounts',
    {
      title: 'Get Accounts',
      description: 'Return the wallet addresses configured in this local signer.',
      inputSchema: {},
    },
    async () => {
      const wallets = getConfiguredWallets().filter((w) => w.configured);
      return textResult({
        accounts: wallets.map(({ chainFamily, address, walletId }) => ({
          chainFamily,
          address,
          walletId,
        })),
      });
    },
  );

  server.registerTool(
    'sign_and_broadcast_transaction',
    {
      title: 'Sign And Broadcast Transaction',
      description:
        'Sign an unsigned transaction with the locally configured wallet and broadcast it to the chain. ' +
        'Supports EVM (any chain by ID), Stellar, and Solana. ' +
        'Returns the transaction hash on success.',
      inputSchema: unsignedTransactionSchema.shape,
    },
    async (parsed) => {
      const tx = parsed as unknown as UnsignedTransaction;

      switch (tx.chainFamily) {
        case 'EVM': {
          if (!tx.to) throw new Error('EVM transaction requires "to" field');
          const result = await signAndBroadcastEvm(tx);
          return textResult(result);
        }
        case 'STELLAR': {
          if (!tx.serializedTransactionXdr) {
            throw new Error('Stellar transaction requires "serializedTransactionXdr" field');
          }
          const result = await signAndBroadcastStellar(tx);
          return textResult(result);
        }
        case 'SOLANA': {
          if (!tx.serializedTransactionBase64) {
            throw new Error('Solana transaction requires "serializedTransactionBase64" field');
          }
          const result = await signAndBroadcastSolana(tx);
          return textResult(result);
        }
        default:
          throw new Error(`Unsupported chainFamily: ${(tx as UnsignedTransaction).chainFamily}`);
      }
    },
  );
}
