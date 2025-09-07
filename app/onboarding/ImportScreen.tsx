import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { styled } from 'nativewind';
import { generateMnemonic, createWalletFromMnemonic, createWalletFromPrivateKey, deriveAddress } from '../../core/kiwi/wallet';
import { storeSecret, requireBiometric } from '../../core/security/secureStorage';

// Styled components using NativeWind (Tailwind for React Native)
const Container = styled(View);
const Button = styled(TouchableOpacity);
const Input = styled(TextInput);
const Label = styled(Text);

export default function ImportScreen({ navigation }: any) {
  const [mode, setMode] = useState<'mnemonic' | 'privateKey'>('mnemonic');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [address, setAddress] = useState<string | null>(null);

  const handleImport = async () => {
    setError('');
    try {
      // Normalize input
      const value = input.trim();
      if (!value) throw new Error('Please enter your mnemonic or private key');
      let wallet;
      if (mode === 'mnemonic') {
        // Expect space separated words
        wallet = createWalletFromMnemonic(value);
      } else {
        wallet = createWalletFromPrivateKey(value);
      }
      // Derive the default address (index 0)
      const addr = deriveAddress(wallet);
      setAddress(addr);
      // Prompt biometrics before saving secrets
      const ok = await requireBiometric('Authenticate to import wallet');
      if (!ok) {
        setError('Authentication cancelled');
        return;
      }
      // Persist the raw secret (mode and value) to secure storage with biometrics required on retrieval
      await storeSecret('spectre_wallet_secret', JSON.stringify({ mode, value }), true);
      // Navigate to dashboard (placeholder)
      // navigation.navigate('Dashboard');
    } catch (e: any) {
      setError(e.message ?? 'Import failed');
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-900 p-6" contentContainerStyle={{ flexGrow: 1 }}>
      <Container className="flex-1 justify-center">
        <Text className="text-3xl font-bold text-center text-white mb-4">Import Wallet</Text>
        <View className="flex-row justify-center mb-4">
          <Button
            className={`px-4 py-2 mx-1 rounded-full ${mode === 'mnemonic' ? 'bg-cyan-600' : 'bg-gray-700'}`}
            onPress={() => setMode('mnemonic')}
          >
            <Text className="text-white">Mnemonic</Text>
          </Button>
          <Button
            className={`px-4 py-2 mx-1 rounded-full ${mode === 'privateKey' ? 'bg-cyan-600' : 'bg-gray-700'}`}
            onPress={() => setMode('privateKey')}
          >
            <Text className="text-white">Private Key</Text>
          </Button>
        </View>
        <Label className="text-white mb-2">{mode === 'mnemonic' ? 'Enter your mnemonic words' : 'Enter your private key'}</Label>
        <Input
          className="border border-gray-700 rounded-md p-3 text-white h-32"
          multiline
          placeholder={mode === 'mnemonic' ? 'twelve or twenty four words separated by spaces' : 'hexadecimal private key'}
          placeholderTextColor="#6B7280"
          value={input}
          onChangeText={setInput}
        />
        {error ? <Text className="text-red-500 mt-2">{error}</Text> : null}
        {address ? <Text className="text-green-400 mt-2">Imported address: {address}</Text> : null}
        <Button
          onPress={handleImport}
          className="mt-4 bg-cyan-600 py-3 rounded-md items-center"
        >
          <Text className="text-white font-semibold">Import</Text>
        </Button>
      </Container>
    </ScrollView>
  );
}