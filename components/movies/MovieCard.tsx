// components/movies/MovieCard.tsx
import React, { useState } from 'react';
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Dimensions,
    StyleProp,
    ViewStyle,
} from 'react-native';
import { useRouter } from 'expo-router';
import Colors from '@/constants/Colors';
import { POSTER_SIZES, DEFAULT_POSTER_URL } from '@/api/tmdb';

interface MovieCardProps {
    id: number;
    title: string;
    posterPath: string | null;
    size?: 'small' | 'medium' | 'large';
    containerStyle?: StyleProp<ViewStyle>;
    rating?: number;
}

const { width } = Dimensions.get('window');

export default function MovieCard({
    id,
    title,
    posterPath,
    size = 'medium',
    containerStyle,
    rating,
}: MovieCardProps) {
    const router = useRouter();

    let cardWidth, cardHeight;

    switch (size) {
        case 'small':
            cardWidth = width * 0.25; // Smaller width for a more compact look
            cardHeight = cardWidth * 1.5;
            break;
        case 'large':
            cardWidth = width * 0.5;
            cardHeight = cardWidth * 1.5;
            break;
        case 'medium':
        default:
            cardWidth = width * 0.32; // Slightly smaller for better grid layout
            cardHeight = cardWidth * 1.5;
            break;
    }

    const imageSize = size === 'small' ? 'small' : 'medium';
    const [imageError, setImageError] = useState(false);
    
    const handlePress = () => {
        router.push(`/movie/${id}`);
    };

    return (
        <TouchableOpacity
            style={[
                styles.container,
                { width: cardWidth, height: cardHeight },
                containerStyle,
            ]}
            onPress={handlePress}
            activeOpacity={0.8}
        >
            <View style={styles.imageContainer}>
                <Image
                    source={{
                        uri: posterPath && !imageError
                            ? `${POSTER_SIZES[imageSize]}${posterPath}`
                            : DEFAULT_POSTER_URL
                    }}
                    style={styles.poster}
                    resizeMode="cover"
                    onError={() => setImageError(true)}
                />
            </View>
            {rating && (
                <View style={{position: 'absolute', top: 6, right: 6, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, flexDirection: 'row', alignItems: 'center'}}>
                    <Text style={{color: '#FFD700', fontWeight: 'bold', fontSize: 12, marginRight: 2}}>
                        {rating.toFixed(1)}
                    </Text>
                    <Text style={{color: '#FFD700', fontSize: 12}}>★</Text>
                </View>
            )}
            {size !== 'small' && (
                <View style={styles.titleContainer}>
                    <Text style={styles.title} numberOfLines={2}>
                        {title}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 16, // More rounded corners
        overflow: 'hidden',
        backgroundColor: Colors.card.dark,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 4.0,
        shadowRadius: 4,
        elevation: 5, // Add elevation for a subtle 3D effect
        width: '100%', // Take full width of parent container
        // borderWidth: 2, // Removed yellow border
        // borderColor: '#FFD700',
    },
    imageContainer: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: Colors.card.dark,
    },
    poster: {
        width: '100%',
        height: '100%',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
    },
    titleContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 8,
        borderBottomLeftRadius: 16,
        borderBottomRightRadius: 16,
    },
    title: {
        color: Colors.text.dark,
        fontSize: 13, // Slightly smaller font
        fontWeight: '600',
        textAlign: 'center',
        fontFamily: 'Poppins-Medium',
        marginVertical: 2, // Add some vertical margin
    },
});