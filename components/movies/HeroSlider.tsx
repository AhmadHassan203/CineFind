import * as React from 'react';
import { useRef, useState, useEffect, useCallback } from 'react';
import {
    StyleSheet,
    View,
    FlatList,
    Dimensions,
    Image,
    Text,
    TouchableOpacity,
    Animated,
    NativeSyntheticEvent,
    NativeScrollEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { POSTER_SIZES, Movie, DEFAULT_POSTER_URL } from '@/api/tmdb';
import Colors from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');
const ITEM_WIDTH = width * 0.6;
const ITEM_HEIGHT = height * 0.38;
const ACTIVE_ITEM_SCALE = 1.15;
const INACTIVE_ITEM_SCALE = 0.85;
const SPACING = 16;
const MARGIN_HORIZONTAL = (width - ITEM_WIDTH) / 2;

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

interface HeroSliderProps {
    movies: Movie[];
    disableScrollHandling?: boolean;
}

export default function HeroSlider({ movies, disableScrollHandling = false }: HeroSliderProps) {
    const router = useRouter();
    const flatListRef = useRef<FlatList<Movie>>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const autoScrollInterval = setInterval(() => {
            if (movies.length > 0 && flatListRef.current) {
                const nextIndex = (activeIndex + 1) % movies.length;
                flatListRef.current.scrollToIndex({
                    index: nextIndex,
                    animated: true,
                    viewPosition: 0.5
                });
                setActiveIndex(nextIndex);
            }
        }, 5000);

        return () => clearInterval(autoScrollInterval);
    }, [activeIndex, movies.length]);

    const handleMomentumScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (disableScrollHandling) return;
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / (ITEM_WIDTH + SPACING));
        setActiveIndex(index);
    }, [disableScrollHandling]);

    const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (disableScrollHandling) return;
        scrollX.setValue(event.nativeEvent.contentOffset.x);
    }, [disableScrollHandling, scrollX]);

    const handleViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: Array<{ index: number }> }) => {
        if (viewableItems.length > 0) {
            setActiveIndex(viewableItems[0].index);
        }
    }, []);

    const viewabilityConfig = {
        itemVisiblePercentThreshold: 50,
    };

    const getItemLayout = useCallback(
        (data: ArrayLike<Movie> | null | undefined, index: number) => ({
            length: ITEM_WIDTH + SPACING,
            offset: (ITEM_WIDTH + SPACING) * index,
            index,
        }),
        []
    );

    const handleMoviePress = (movieId: number) => {
        router.push(`/movie/${movieId}`);
    };

    if (!movies || movies.length === 0) {
        return null;
    }

    return (
        <View style={styles.container}>
            <AnimatedFlatList
                ref={flatListRef as React.RefObject<FlatList<Movie>>}
                data={movies.slice(0, 5)}
                horizontal
                pagingEnabled
                snapToInterval={ITEM_WIDTH + SPACING}
                decelerationRate="fast"
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id.toString()}
                onScroll={handleScroll}
                onViewableItemsChanged={handleViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                snapToAlignment="center"
                contentContainerStyle={styles.flatListContent}
                onMomentumScrollEnd={handleMomentumScrollEnd}
                getItemLayout={getItemLayout}
                renderItem={({ item, index }) => {
                    const inputRange = [
                        (index - 1) * (ITEM_WIDTH + SPACING),
                        index * (ITEM_WIDTH + SPACING),
                        (index + 1) * (ITEM_WIDTH + SPACING)
                    ];

                    const scale = scrollX.interpolate({
                        inputRange,
                        outputRange: [INACTIVE_ITEM_SCALE, ACTIVE_ITEM_SCALE, INACTIVE_ITEM_SCALE],
                        extrapolate: 'clamp',
                    });

                    const opacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.7, 1, 0.7],
                        extrapolate: 'clamp',
                    });

                    const translateX = scrollX.interpolate({
                        inputRange,
                        outputRange: [-ITEM_WIDTH * 0.2, 0, ITEM_WIDTH * 0.2],
                        extrapolate: 'clamp',
                    });

                    return (
                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={() => handleMoviePress(item.id)}
                        >
                            <Animated.View
                                style={[
                                    styles.slide,
                                    {
                                        transform: [{ scale }, { translateX }],
                                        opacity,
                                    }
                                ]}
                            >
                                <View style={styles.imageWrapper}>
                                    <Image
                                        source={{
                                            uri: item.poster_path
                                                ? `${POSTER_SIZES.large}${item.poster_path}`
                                                : DEFAULT_POSTER_URL
                                        }}
                                        style={styles.image}
                                        resizeMode="cover"
                                        onError={(e) => console.error('Error loading image:', e.nativeEvent.error)}
                                    />
                                    <LinearGradient
                                        colors={[
                                            'transparent',
                                            'rgba(18,18,18,0.6)',
                                            'rgba(18,18,18,0.9)',
                                            'rgba(18,18,18,1)',
                                        ]}
                                        style={styles.gradient}
                                    />
                                </View>
                                <View style={styles.contentContainer}>
                                    <Text style={styles.movieTitle}>{item.title}</Text>
                                    <View style={styles.ratingContainer}>
                                        <Text style={styles.ratingText}>{item.vote_average?.toFixed(1) ?? ''}</Text>
                                        <Text style={styles.ratingStar}>★</Text>
                                    </View>
                                </View>
                            </Animated.View>
                        </TouchableOpacity>
                    );
                }}
            />

            <View style={styles.pagination}>
                {movies.slice(0, 5).map((_, index) => (
                    <View
                        key={index}
                        style={[
                            styles.dot,
                            index === activeIndex && styles.activeDot,
                        ]}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        height: ITEM_HEIGHT * ACTIVE_ITEM_SCALE + 80,
        width: '100%',
        marginBottom: 24,
        backgroundColor: Colors.background.dark,
    },
    flatListContent: {
        paddingHorizontal: MARGIN_HORIZONTAL,
        alignItems: 'center',
    },
    slide: {
        width: ITEM_WIDTH,
        height: ITEM_HEIGHT,
        marginRight: SPACING,
        position: 'relative',
        borderRadius: 28,
        overflow: 'hidden',
        backgroundColor: Colors.card.dark,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 10,
    },
    imageWrapper: {
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    gradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '60%',
    },
    contentContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 16,
        zIndex: 10,
    },
    movieTitle: {
        color: Colors.text.dark,
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 8,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 3,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    ratingText: {
        color: '#FFD700',
        fontWeight: 'bold',
        fontSize: 13,
        marginRight: 2,
    },
    ratingStar: {
        color: '#FFD700',
        fontSize: 13,
    },
    pagination: {
        position: 'absolute',
        bottom: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        width: '100%',
        zIndex: 10,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.4)',
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: Colors.primary.dark,
        width: 24,
        height: 8,
        borderRadius: 4,
    },
});
