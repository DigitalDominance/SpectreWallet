/**
 * Wallet wrapper around the Kiwi SDK.
 *
 * This module centralises all Kiwi operations used by the app and ensures
 * that secrets never leave the device.  Do not import directly from
 * `core/kiwi/src` elsewhere in the codebase; instead, extend this wrapper
 * when you need additional functionality.
 */

import { Mnemonic, Wallet as KiwiWallet, Wasm, Kiwi } from './src/index';

// Set a default network on module initialisation.  Consumers can override
// this by calling `setNetwork` explicitly.
Kiwi.setNetwork(Wasm.NetworkType.Mainnet);

/** Generate a random mnemonic phrase.  Accepts 12 or 24 as the strength. */
export function generateMnemonic(strength: 12 | 24 = 12): string {
  return Mnemonic.random(strength);
}

/** Create a wallet from a mnemonic and optional password. */
export function createWalletFromMnemonic(mnemonic: string, password: string = ''): any {
  return KiwiWallet.fromMnemonic(mnemonic, password);
}

/** Create a wallet from a raw private key (hex string). */
export function createWalletFromPrivateKey(privateKey: string): any {
  return KiwiWallet.fromPrivateKey(privateKey);
}

/** Derive the address for a given wallet.  If an index > 0 is supplied
 * the wallet is assumed to be an HD wallet and `newWallet(index)` is
 * called to derive the child wallet.  Returns the address as a Bech32
 * string.
 */
export function deriveAddress(wallet: any, index: number = 0, network: Wasm.NetworkType = Kiwi.network): string {
  let targetWallet = wallet;
  if (index > 0 && typeof wallet.newWallet === 'function') {
    targetWallet = wallet.newWallet(index);
  }
  return targetWallet.toAddress(network).toString();
}

/** Sign an arbitrary message with the given wallet.  Returns the signature
 * as a hex string. */
export function signMessage(wallet: any, message: string): string {
  return wallet.signMessage(message);
}

/** Verify a signature for a message against the wallet’s public key. */
export function verifyMessage(wallet: any, message: string, signature: string): boolean {
  return wallet.verifyMessage(message, signature);
}

/** Expose the Wasm NetworkType enum for convenience. */
export const NetworkType = Wasm.NetworkType;

/** Allow consumers to override the global network.  Use with caution. */
export function setNetwork(network: Wasm.NetworkType): void {
  Kiwi.setNetwork(network);
}