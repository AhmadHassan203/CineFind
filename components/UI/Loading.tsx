import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/Colors';

interface LoadingProps {
  size?: 'small' | 'large';
  message?: string;
}

export default function Loading({ size = 'large', message }: LoadingProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator
        size={size}
        color={Colors.primary.dark}
        style={styles.spinner}
      />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  spinner: {
    marginBottom: 10,
  },
  message: {
    color: Colors.text.dark,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 8,
  },
});