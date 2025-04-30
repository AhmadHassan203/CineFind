import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { PROFILE_SIZES, Cast } from '@/api/tmdb';
import Colors from '@/constants/Colors';

interface CastListItemProps {
  cast: Cast;
}

export default function CastListItem({ cast }: CastListItemProps) {
  const router = useRouter();

  const handlePress = () => {
    router.push(`/actor/${cast.id}`);
  };

  const imageUrl = cast.profile_path
    ? `${PROFILE_SIZES.medium}${cast.profile_path}`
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
      <Text style={styles.name} numberOfLines={1}>
        {cast.name}
      </Text>
      <Text style={styles.character} numberOfLines={1}>
        {cast.character}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 90,
    marginRight: 16,
  },
  imageContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    overflow: 'hidden',
    marginBottom: 8,
    backgroundColor: Colors.card.dark,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  name: {
    color: Colors.text.dark,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  character: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    textAlign: 'center',
  },
});