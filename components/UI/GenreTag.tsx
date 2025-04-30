import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Colors from '@/constants/Colors';

interface GenreTagProps {
  name: string;
}

export default function GenreTag({ name }: GenreTagProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.genre.dark,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 8,
  },
  text: {
    color: Colors.text.dark,
    fontSize: 12,
    fontWeight: '500',
  },
});