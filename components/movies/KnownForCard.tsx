import React from 'react';
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { POSTER_SIZES, PersonMovieCredit } from '@/api/tmdb';
import Colors from '@/constants/Colors';

interface KnownForCardProps {
  movie: PersonMovieCredit;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.25;
const CARD_HEIGHT = CARD_WIDTH * 1.5;

export default function KnownForCard({ movie }: KnownForCardProps) {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/movie/${movie.id}`);
  };

  const imageUrl = movie.poster_path
    ? `${POSTER_SIZES.small}${movie.poster_path}`
    : 'https://via.placeholder.com/185x278?text=No+Image';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    marginRight: 12,
  },
  imageContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: Colors.card.dark,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});