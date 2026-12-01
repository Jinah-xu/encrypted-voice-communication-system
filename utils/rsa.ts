import forge from 'node-forge';

// 🔐 Hybrid Encryption: AES-GCM + RSA
export function encryptHybrid(publicKeyPem: string, base64Audio: string) {
  const aesKey = forge.random.getBytesSync(16);
  const iv = forge.random.getBytesSync(12);

  const cipher = forge.cipher.createCipher('AES-GCM', aesKey);
  cipher.start({ iv });
  cipher.update(forge.util.createBuffer(forge.util.decode64(base64Audio)));
  cipher.finish();

  const encryptedAudio = cipher.output.getBytes();
  const tag = cipher.mode.tag.getBytes();

  const publicKey = forge.pki.publicKeyFromPem(publicKeyPem);
  const encryptedAesKey = publicKey.encrypt(aesKey, 'RSA-OAEP');

  return {
    aesKey: forge.util.encode64(encryptedAesKey),
    nonce: forge.util.encode64(iv),
    tag: forge.util.encode64(tag),
    audio: forge.util.encode64(encryptedAudio),
  };
}

// 🔓 Hybrid Decryption (ใช้เวอร์ชันนี้เท่านั้น)
export function decryptHybrid(privateKeyPem: string, encryptedPayload: {
  aesKey: string,
  nonce: string,
  tag: string,
  audio: string
}) {
  const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
  const aesKeyBytes = privateKey.decrypt(
    forge.util.decode64(encryptedPayload.aesKey),
    'RSA-OAEP'
  );

  const decipher = forge.cipher.createDecipher('AES-GCM', aesKeyBytes);
  decipher.start({
    iv: forge.util.decode64(encryptedPayload.nonce),
    tag: forge.util.createBuffer(forge.util.decode64(encryptedPayload.tag))
  });

  decipher.update(forge.util.createBuffer(forge.util.decode64(encryptedPayload.audio)));

  const success = decipher.finish();
  if (!success) throw new Error('AES-GCM tag mismatch or corrupt data');

  const decryptedAudio = forge.util.encode64(decipher.output.getBytes());

  return { audio: decryptedAudio };
}
