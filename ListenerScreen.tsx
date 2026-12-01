import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ListenerScreen({ navigation }: any) {
  const [message, setMessage] = useState('');
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [intercepted, setIntercepted] = useState<any>(null);

  const playFakeNoise = async () => {
    setMessage('🔊 Playing fake noise...');
    setPlaying(true);

    try {
      const { sound } = await Audio.Sound.createAsync(
        require('./assets/whitenoise.mp3')
      );
      setSound(sound);
      await sound.playAsync();
      setMessage('🎧 Listening to audio...');

      // Fake intercepted encrypted data
      const stored = await AsyncStorage.getItem('encryptedPayload');
      if (stored) {
        const parsed = JSON.parse(stored);
        setIntercepted(parsed);
      }
    } catch (err) {
      console.error('Failed to play Audio:', err);
      setMessage('❌ Failed to play Audio.');
    }
  };

  const stopNoise = async () => {
    if (sound) {
      await sound.stopAsync();
      await sound.unloadAsync();
      setSound(null);
      setMessage('⏹ Audio stopped');
      setPlaying(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Intercept Audio from...</Text>

      <TouchableOpacity style={styles.button} onPress={playFakeNoise} disabled={playing}>
        <Text style={styles.buttonText}>Play Audio</Text>
      </TouchableOpacity>

      {playing && (
        <TouchableOpacity style={styles.stopButton} onPress={stopNoise}>
          <Text style={styles.buttonText}>Stop</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.status}>{message}</Text>

      {/* 📦 Show intercepted data only after Play */}
      {playing && intercepted ? (
        <View style={styles.payloadBox}>
          <Text style={styles.payloadTitle}>📦 Encrypted Payload:</Text>
          <ScrollView style={{ maxHeight: 160 }}>
            <Text style={styles.payloadText}>🔐 AES Key: {intercepted.aesKey?.slice(0, 50)}...</Text>
            <Text style={styles.payloadText}>🌀 Nonce: {intercepted.nonce}</Text>
            <Text style={styles.payloadText}>🏷️ Tag: {intercepted.tag}</Text>
          </ScrollView>
          <Text style={styles.note}>
            ⚠️ This encrypted data cannot be understood without the private key.
          </Text>
        </View>
      ) : playing ? (
        <Text style={{ marginTop: 10, fontStyle: 'italic' }}>
          🔍 Listening for encrypted data...
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 24, marginBottom: 20, fontWeight: 'bold' },
  button: {
    backgroundColor: '#fbbc04',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    width: '80%',
  },
  stopButton: {
    backgroundColor: '#d32f2f',
    padding: 12,
    borderRadius: 8,
    width: '80%',
  },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '600' },
  status: { marginTop: 30, fontSize: 16, color: '#444' },
  payloadBox: {
    marginTop: 30,
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#fafafa',
    borderRadius: 10,
  },
  payloadTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  payloadText: {
    fontSize: 13,
    color: '#333',
    marginBottom: 4,
  },
  note: {
    fontSize: 12,
    marginTop: 10,
    color: '#777',
    fontStyle: 'italic',
  },
});
