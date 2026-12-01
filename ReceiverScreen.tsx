import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import React, { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { decryptHybrid } from './utils/rsa';

const privateKey = `-----BEGIN PRIVATE KEY-----
PASTE_YOUR_PRIVATE_KEY_HERE (generate with: openssl genpkey -algorithm RSA -out private.pem)
-----END PRIVATE KEY-----
`;

export default function ReceiverScreen({ navigation }: any) {
  // const [decryptedText, setDecryptedText] = useState('');
  const [decryptedAudio, setDecryptedAudio] = useState('');
  const [message, setMessage] = useState('');
  const soundRef = useRef<Audio.Sound | null>(null);

  const decryptAndPrepare = async () => {
    try {
      setMessage('🔍 Loading from storage...');
      const encryptedJson = await AsyncStorage.getItem('encryptedPayload');
      if (!encryptedJson) {
        setMessage('❌ No encrypted data found.');
        return;
      }

      setMessage('🔓 Decrypting...');
      const encryptedPayload = JSON.parse(encryptedJson);
      const decrypted = decryptHybrid(privateKey, encryptedPayload);

      const fileUri = FileSystem.documentDirectory + 'decryptedAudio.wav';
      await FileSystem.writeAsStringAsync(fileUri, decrypted.audio, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setDecryptedAudio(fileUri);
      // setDecryptedText(JSON.stringify(decrypted, null, 2));
      setMessage('✅ Audio decrypted and ready to play!');
    } catch (e) {
      console.error('❌ Decryption failed:', e);
      setMessage('❌ Decryption failed.');
    }
  };

  const play = async () => {
    try {
      if (!decryptedAudio) return;
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      const { sound } = await Audio.Sound.createAsync({ uri: decryptedAudio });
      soundRef.current = sound;
      await sound.playAsync();
    } catch (e) {
      console.error('Playback error:', e);
    }
  };

  return (
    <View style={styles.container}>
      

      <Button title="Decrypt Audio" onPress={decryptAndPrepare} />
      <Text style={styles.message}>{message}</Text>
      {decryptedAudio !== '' && <Button title="▶ Play Decrypted Audio" onPress={play} />}

      {/* <View style={styles.scrollBox}>
        <ScrollView>
          <Text selectable style={styles.encryptedText}>
            {decryptedText}
          </Text>
        </ScrollView>
      </View> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  navbar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRightWidth: 1,
    borderColor: '#ccc',
  },
  activeTab: {
    backgroundColor: '#ffeecc',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
  },
  message: {
    textAlign: 'center',
    marginVertical: 20,
    fontSize: 16,
  },
  scrollBox: {
    flex: 1,
    maxHeight: '50%',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  encryptedText: {
    fontSize: 12,
    color: '#333',
  },
});
