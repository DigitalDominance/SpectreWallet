# TypeScript models

This folder should contain narrow TypeScript types and interfaces used across
the application.  Do **not** duplicate types exported by the Kiwi SDK –
instead, import the necessary types from `core/kiwi/src/types` when
needed.  Define your own models only for application‑specific views (e.g.
combined balance + USD price) or to normalise API responses.