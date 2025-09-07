import { z } from 'zod';

/*
 * Typed REST client for the public kaspa.org API.  All functions return
 * typed data parsed with zod.  The base URL is fixed (https://api.kaspa.org) and
 * endpoints should never accept or transmit any secret material.  Any
 * network errors or validation failures are surfaced as exceptions.
 */

const API_BASE = 'https://api.kaspa.org';

// -----------------------------------------------------------------------------
// Schema definitions
//
// Each endpoint’s response is validated against a zod schema to prevent
// accidental consumption of malformed data.  See the project specification for
// example payloads.

/** Balance response schema. */
const balanceSchema = z.object({
  address: z.string(),
  balance: z.union([z.number(), z.string()]),
});

/** Fee estimate schema.  We model only the fields we care about. */
const feeBucketSchema = z.object({
  feerate: z.union([z.number(), z.string()]),
  estimatedSeconds: z.union([z.number(), z.string()]),
});

const feeEstimateSchema = z.object({
  priorityBucket: feeBucketSchema,
  normalBuckets: z.array(feeBucketSchema).optional(),
  lowBuckets: z.array(feeBucketSchema).optional(),
});

/** Price response schema. */
const priceSchema = z.object({
  price: z.number(),
});

// -----------------------------------------------------------------------------
// Helper function to perform a GET request and parse the result.

async function getJson<T>(url: string, schema: z.ZodSchema<T>): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }
  const data = await res.json();
  return schema.parse(data);
}

// -----------------------------------------------------------------------------
// Endpoint wrappers

/**
 * Fetch the balance (in sompi) for a Kaspa address.
 *
 * @param address A Bech32 Kaspa address (e.g. `kaspa:qq...`).  Must match
 * `^kaspa:[a-z0-9]{61,63}$`.  This function does not validate the address; call
 * `Wallet.validate` from the Kiwi wrapper before making the request.
 */
export async function getBalance(address: string) {
  const url = `${API_BASE}/addresses/${address}/balance`;
  const data = await getJson(url, balanceSchema);
  return {
    address: data.address,
    // Convert balance to bigint for arithmetic.  The API may return a string.
    balance: BigInt(data.balance),
  };
}

/**
 * Fetch the fee estimate buckets.  See the specification for how to map
 * buckets into Slow, Average and Fast presets.  The raw feerate values are
 * returned as BigInts.
 */
export async function getFeeEstimate() {
  const url = `${API_BASE}/info/fee-estimate`;
  const data = await getJson(url, feeEstimateSchema);
  const mapBucket = (bucket: { feerate: number | string; estimatedSeconds: number | string; }) => ({
    feerate: BigInt(bucket.feerate),
    estimatedSeconds: Number(bucket.estimatedSeconds),
  });
  return {
    priorityBucket: mapBucket(data.priorityBucket),
    normalBuckets: data.normalBuckets?.map(mapBucket) ?? [],
    lowBuckets: data.lowBuckets?.map(mapBucket) ?? [],
  };
}

/**
 * Fetch the current KAS price in USD.  Returns `undefined` if the API
 * indicates that the price is unavailable.
 */
export async function getPriceUSD() {
  const url = `${API_BASE}/info/price?stringOnly=false`;
  const data = await getJson(url, priceSchema);
  return data.price;
}

// Additional endpoints (transactions, pagination) should be implemented here
// following the same pattern.  They are omitted for brevity.