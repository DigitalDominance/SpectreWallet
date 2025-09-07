import { createWalletFromMnemonic, createWalletFromPrivateKey, deriveAddress, signMessage, verifyMessage, setNetwork, NetworkType } from '../core/kiwi/wallet';

describe('wallet wrapper function tests', () => {
  beforeAll(() => {
    setNetwork(NetworkType.Testnet);
  });

  it('create wallet from mnemonic without password', () => {
    const mnemonicStr = 'struggle glare pigeon shine fire cargo offer venture luxury jeans clean initial';
    const wallet = createWalletFromMnemonic(mnemonicStr);
    const addr = deriveAddress(wallet);
    expect(addr).toBe('kaspatest:qpm8ujdydnfhgc8refm63s8m7ajleqal0pzxg4gmsz478hwsnw7c5909ndzjw');
  });

  it('create wallet from mnemonic with password', () => {
    const mnemonicStr = 'struggle glare pigeon shine fire cargo offer venture luxury jeans clean initial';
    const wallet = createWalletFromMnemonic(mnemonicStr, '123456');
    const addr = deriveAddress(wallet);
    expect(addr).toBe('kaspatest:qpt83kqsw23d2y4mfegzpk0ma47jg7uj6ftk5h56n7u9harq9adl5m3rv8dc3');
  });

  it('derive new wallet paths', () => {
    const mnemonicStr = 'struggle glare pigeon shine fire cargo offer venture luxury jeans clean initial';
    const wallet1 = createWalletFromMnemonic(mnemonicStr, '123456');
    const addr1 = deriveAddress(wallet1, 1);
    expect(addr1).toBe('kaspatest:qrdywt2k8cud7rfv49x4hhxft3vhwwzyucn8c5cs9ksunj0uc5cyu20gtygfx');
    const wallet2 = createWalletFromMnemonic(mnemonicStr, '123456');
    const addr2 = deriveAddress(wallet2, 1);
    expect(addr2).toBe('kaspatest:qrdywt2k8cud7rfv49x4hhxft3vhwwzyucn8c5cs9ksunj0uc5cyu20gtygfx');
  });

  it('create wallet from private key', () => {
    const pk = 'f7551d5a10209069bd484b480471f70f293e9c77d4e844efc519c9b17b03c4e7';
    const wallet = createWalletFromPrivateKey(pk);
    const addr = deriveAddress(wallet);
    expect(addr).toBe('kaspatest:qrdywt2k8cud7rfv49x4hhxft3vhwwzyucn8c5cs9ksunj0uc5cyu20gtygfx');
  });

  it('sign and verify message', () => {
    const pk = 'f7551d5a10209069bd484b480471f70f293e9c77d4e844efc519c9b17b03c4e7';
    const wallet = createWalletFromPrivateKey(pk);
    const msg = 'login';
    const sig = signMessage(wallet, msg);
    const ok = verifyMessage(wallet, msg, sig);
    expect(ok).toBe(true);
  });
});