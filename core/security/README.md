# Security helpers

This directory is reserved for security‑related modules, such as wrappers around
secure storage APIs (e.g. `expo-secure-store`), biometric gating and
screenshot‑protection hooks.  Implementations should be platform agnostic and
avoid leaking any sensitive material to logs or network requests.

TODO: Implement SecureStorage service that encrypts and persists mnemonics,
private keys and other secrets, along with helpers for enabling optional
biometric locks on sensitive actions.