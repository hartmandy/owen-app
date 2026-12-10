import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function IconTest() {
  const icons = [
    'notifications',
    'notifications-outline',
    'paw',
    'paw-outline',
    'person',
    'person-outline',
    'arrow-back',
    'add',
    'checkmark',
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Icon Test</Text>
      <View style={styles.iconGrid}>
        {icons.map((icon) => (
          <View key={icon} style={styles.iconItem}>
            <Ionicons name={icon as any} size={24} color="black" />
            <Text style={styles.iconLabel}>{icon}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  iconItem: {
    alignItems: 'center',
    margin: 10,
    width: 80,
  },
  iconLabel: {
    marginTop: 5,
    fontSize: 10,
    textAlign: 'center',
  },
});