import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import ListenerScreen from './ListenerScreen';
import ReceiverScreen from './ReceiverScreen';
import SenderScreen from './SenderScreen';

const Tab = createMaterialTopTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <View style={styles.container}>
        <Tab.Navigator
          screenOptions={{
            tabBarLabelStyle: { fontSize: 14 },
            tabBarStyle: { backgroundColor: '#f0f0f0' },
            tabBarIndicatorStyle: { backgroundColor: '#d4a221' },
          }}
        >
          <Tab.Screen name="Sender" component={SenderScreen} />
          <Tab.Screen name="Receiver" component={ReceiverScreen} />
          <Tab.Screen name="Listener" component={ListenerScreen} />
        </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 60, // 👈 เพิ่มระยะห่างด้านบน
    flex: 1,
  },
});
