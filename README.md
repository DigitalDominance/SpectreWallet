# Spectre Wallet (Kaspa/KRC20 Mobile App)

This directory contains the source code for **Spectre Wallet**, a mobile wallet for the Kaspa blockchain and KRC‑20 tokens built with React Native (Expo) and TypeScript.  The app implements a fully client‑side wallet where all private keys, mnemonics and signing material stay on the device.

The wallet depends on the [Kiwi SDK](https://github.com/kasplex/kiwi) but does **not** pull it from npm.  Instead, we ship the SDK’s source code directly in this repository.  See [`core/kiwi/README.md`](core/kiwi/README.md) for details on how the SDK is integrated and which APIs are exposed.  A helper script, `npm run setup:kiwi`, extracts the Kiwi source from the provided `sdk‑kiwi‑main.zip` archive into `core/kiwi` so you don’t need to download any external dependencies.

## Repository structure

```
spectre-wallet/
├── app/                 # Expo router/React Navigation screens (onboarding, wallet, settings…)
├── core/
│   ├── api/             # REST clients for https://api.kaspa.org
│   ├── kiwi/            # Local copy of the Kiwi SDK (populated by the setup script)
│   ├── security/        # Secure storage, screenshot protection, biometric helpers
│   └── …
├── state/               # React Query caches and lightweight Zustand/Context stores
├── types/               # Narrow TypeScript models based on Kiwi types
├── utils/               # Formatters, guards and helpers (sompi↔KAS converters etc.)
├── theme/               # Dark glassmorphism tokens, gradients and shadows
├── background/          # Animated cyan/teal network background components
└── scripts/
    └── setup-kiwi.js    # Extracts the Kiwi SDK into `core/kiwi`
```

## Node and development environment

Spectre Wallet requires **Node ≥ 20.13.1** at development and build time.  This requirement is enforced via the `engines` field in `package.json`.  Using a newer Node (v22+) is fine, but older Node versions may lack APIs used by the Kiwi SDK and the Expo toolchain.

To prepare the project for development:

```sh
# 1. Install dependencies (React Native, Expo, TanStack Query, Zod, etc.)
pnpm install

# 2. Extract Kiwi v1.0.22 into core/kiwi
pnpm run setup:kiwi

# 3. Start the Expo development server
pnpm start
```

The `setup:kiwi` script will unpack the provided `sdk‑kiwi‑main.zip`, copy its source (both TypeScript and WebAssembly files) into `core/kiwi` and remove any previous contents.  You should re‑run this script whenever the SDK zip is updated.

## Security model

The wallet never transmits or logs any sensitive information such as private keys or mnemonic phrases.  Secrets are generated, stored and used only locally via **expo‑secure‑store** on iOS and Android.  All network clients in `core/api` are pure and stateless; they never have access to secrets.  Additional security measures include optional biometric gating, explicit confirmation flows for sensitive actions, and screenshot protection on Android.

For a high‑level overview of the app’s flows and acceptance criteria, refer to the project specification in the root of this repository.