import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import React, { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { encryptHybrid } from './utils/rsa';


const receiverPublicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAy9KLrCszIXQIfe+F2VWX
XV7GdNJaUCIjG3VTC61EyGTvfs2hfgtgytQ96ebjhD2WIPdi4zn58gk5A8z14f+s
Q7rEbAL1vo/+FAC/ooRHbRuWMmxJqpLNeAdsK69zCL7uYDNQpVGg54CMslfsWYTS
tGO+BO7Fm+ACk75RgOHFQIPJyL/G/uBFvr7N8ZFVrRphL1u42WLofybygI6SkT12
AwD51EmRawaqHk+flGOOjqBuHGoLYmxXJFr3F7t92N+C/b8sJZxQFHAaW8aHToBV
IX8WFqzZzQEgIET7fntMPrC3CBeB7hh92vUpfG0Q/j/3d8CVPtytkV5X1qtWVTJV
vQIDAQAB
-----END PUBLIC KEY-----`;

export default function SenderScreen({ navigation }: any) {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [message, setMessage] = useState('');
  // const [encryptedText, setEncryptedText] = useState('');

  const startRecording = async () => {
    setMessage('Recording...');
    await Audio.requestPermissionsAsync();
    await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });

    const { recording } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    );
    recordingRef.current = recording;
    setRecording(recording);
  };

  const stopAndEncrypt = async () => {
    try {
      setMessage('Stopping and encrypting...');
      await recordingRef.current?.stopAndUnloadAsync();
      const uri = recordingRef.current?.getURI();
      if (!uri) throw new Error('Recording URI not found');

      const base64Audio = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const encrypted = encryptHybrid(receiverPublicKey, base64Audio);
      const displayText = JSON.stringify(encrypted, null, 2);
      await AsyncStorage.setItem('encryptedPayload', JSON.stringify(encrypted));
      await AsyncStorage.setItem('encryptedRawAudio', encrypted.audio); // base64 audio only

      const testStorage = async () => {
        const audio = await AsyncStorage.getItem('encryptedRawAudio');
        console.log('Raw Encrypted Audio:', audio?.substring(0, 100)); // แสดงแค่ 100 ตัวแรก
      };
      
      // setEncryptedText(displayText);

      setMessage('✅ Recorded Encrypted!');
    } catch (error) {
      console.error('Encryption failed:', error);
      setMessage('❌ Encryption failed.');
    }
  };
  

  const playRecording = async () => {
    try {
      const uri = recordingRef.current?.getURI();
      if (!uri) throw new Error('No recording found');
      const { sound } = await Audio.Sound.createAsync({ uri });
      await sound.playAsync();
    } catch (error) {
      console.error('Play failed:', error);
      setMessage('❌ Play failed.');
    }
  };

  return (
    <View style={styles.container}>
      

      <Button
        title={recording ? 'Stop & Encrypt' : 'Start Recording'}
        onPress={recording ? stopAndEncrypt : startRecording}
      />

      <View style={{ marginTop: 10 }}>
        <Button title="Play Recording" onPress={playRecording} disabled={!recording} />
      </View>

      <Text style={styles.message}>{message}</Text>

      {/* 🧾 Encrypted text box
      <View style={styles.scrollBox}>
        <ScrollView>
          <Text selectable style={styles.encryptedText}>
            {encryptedText}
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
