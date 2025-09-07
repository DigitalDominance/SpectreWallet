# Kiwi SDK Integration

The Kiwi SDK (v1.0.22) provides wallet/key management, transaction construction/signing and KRC‑20 helpers for the Kaspa blockchain.  In order to avoid shipping it as an external dependency, the SDK’s source code is copied into `core/kiwi` via the `npm run setup:kiwi` script.  The original archive is stored at the monorepo root (`sdk‑kiwi‑main.zip`).  When the setup script runs it extracts the archive, copies the `src/` and `wasm/` folders into `core/kiwi` and removes any previous contents.

## Usage

The SDK exports many classes and functions.  Spectre Wallet wraps only a narrow subset of these to ensure that secrets never leave the device and that the API surface remains stable.  The recommended entry point for consumers is the `core/kiwi/wallet.ts` wrapper (to be implemented), which re‑exports only the handful of functions the app needs:

* `generateMnemonic(strength: 12 | 24): string[]` – returns an array of 12 or 24 mnemonic words.  Internally calls `Mnemonic.random` from the Kiwi SDK.
* `createFromMnemonic(mnemonic: string, password?: string): Wallet` – creates a new wallet instance from an existing mnemonic.  Uses the SDK’s `Wallet.fromMnemonic` under the hood.
* `deriveAddress(wallet: Wallet, index = 0, network?: Wasm.NetworkType): string` – derives the `index`th address for the given wallet on the specified network (defaulting to the network selected via `Kiwi.setNetwork`).
* `buildSignBroadcast(opts: { wallet: Wallet; to: string; amountSompi: bigint; feeSompi: bigint; }): Promise<TxId>` – builds a transaction, signs it and broadcasts it to the Kaspa network.  Relies on `wallet.buildTransaction`, `wallet.signTransaction` and `wallet.broadcast` from the SDK.  Never persists private keys or raw transaction data outside secure storage.
* `krc20ListBalances(address: string): Promise<Array<{ symbol: string; name: string; balance: bigint; decimals: number; }>>` – returns a list of known KRC‑20 tokens and their balances for the given address.  Delegates to the SDK’s KRC‑20 helpers.

When adding new functionality to the wallet, avoid importing directly from the SDK subdirectories.  Instead, extend the wrapper module so that all Kiwi calls are centralised.  This makes it easier to audit the code for any inadvertent secret leakage.

## Updating Kiwi

If a newer Kiwi release needs to be integrated, replace `sdk‑kiwi‑main.zip` in the repository root with the newer archive and re‑run `npm run setup:kiwi`.  This will refresh the contents of `core/kiwi` accordingly.  Avoid modifying the generated files directly; instead, layer any custom logic on top via wrapper modules.
