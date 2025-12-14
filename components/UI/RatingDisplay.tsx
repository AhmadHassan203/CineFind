import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import Colors from '@/constants/Colors'
import { FontSizes, Fonts } from '@/constants/Fonts'

interface RatingDisplayProps {
  rating: number
  size?: 'small' | 'medium' | 'large'
  showSource?: boolean
}

export default function RatingDisplay({ rating, size = 'medium', showSource = true }: RatingDisplayProps) {
  const sizeMap = {
    small: { iconSize: 12, textSize: 12, sourceSize: 8 },
    medium: { iconSize: 16, textSize: 14, sourceSize: 10 },
    large: { iconSize: 20, textSize: 18, sourceSize: 12 },
  }

  const { iconSize, textSize, sourceSize } = sizeMap[size]

  return (
    <View style={styles.container}>
      <MaterialIcons name="star" size={iconSize} color="#FFD700" />
      <Text style={[styles.rating, { fontSize: textSize }]}>
        {rating.toFixed(1)}
      </Text>
      {showSource && (
        <Text style={[styles.source, { fontSize: sourceSize }]}>
          {' '}TMDB
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontFamily: Fonts.body.medium,
    fontWeight: '600',
    color: '#fff',
  },
  source: {
    marginLeft: 2,
    fontFamily: Fonts.body.regular,
    color: '#999',
  },
})
