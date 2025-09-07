import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

/**
 * A simple wrapper around expo-secure-store that optionally enforces
 * biometric authentication before retrieving secrets.  Use this module
 * whenever persisting or accessing sensitive data such as mnemonics or
 * private keys.  Secrets are stored encrypted in the device keychain/keystore.
 */

/** Store a secret value.  Secrets are encrypted and require authentication
 * when retrieved.  If `requireAuth` is false the secret can be read
 * programmatically without prompting the user.
 */
export async function storeSecret(key: string, value: string, requireAuth: boolean = true): Promise<void> {
  await SecureStore.setItemAsync(key, value, {
    requireAuthentication: requireAuth,
  });
}

/** Retrieve a secret.  Will prompt for biometric/pin authentication if
 * requireAuthentication was true when the value was stored.  If the user
 * cancels or authentication fails, `null` is returned.
 */
export async function getSecret(key: string): Promise<string | null> {
  return await SecureStore.getItemAsync(key);
}

/** Delete a secret permanently. */
export async function deleteSecret(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key);
}

/**
 * Prompt the user for biometric authentication.  Returns `true` if the
 * authentication succeeds or if the device doesn’t support biometrics;
 * otherwise returns `false`.
 */
export async function requireBiometric(promptMessage: string = 'Authenticate'): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) return true;
  const supported = await LocalAuthentication.supportedAuthenticationTypesAsync();
  if (!supported || supported.length === 0) return true;
  const result = await LocalAuthentication.authenticateAsync({ promptMessage });
  return result.success;
}