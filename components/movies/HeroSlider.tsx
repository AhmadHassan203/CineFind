// HeroSlider.tsx
import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
    StyleSheet,
    View,
    FlatList,
    Dimensions,
    Image,
    Text,
    TouchableOpacity,
    Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { POSTER_SIZES, Movie, DEFAULT_POSTER_URL } from '@/api/tmdb';
import Colors from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';

interface HeroSliderProps {
    movies: Movie[];
}

const { width, height } = Dimensions.get('window');
const ITEM_WIDTH = width * 0.6;
const ITEM_HEIGHT = height * 0.38; // Base height
const ACTIVE_ITEM_SCALE = 1.15; // Scale factor for active item
const INACTIVE_ITEM_SCALE = 0.85; // Scale factor for inactive items
const SPACING = 16;
const MARGIN_HORIZONTAL = (width - ITEM_WIDTH) / 2;

export default function HeroSlider({ movies }: HeroSliderProps) {
    const router = useRouter();
    const flatListRef = useRef<FlatList>(null);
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
    
    // Handle manual scroll ending
    const handleMomentumScrollEnd = (event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const index = Math.round(offsetX / (ITEM_WIDTH + SPACING));
        setActiveIndex(index);
    };

    const handleScroll = Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: false }
    );

    const handleViewableItemsChanged = useCallback(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            setActiveIndex(viewableItems[0].index);
        }
    }, []);

    const viewabilityConfig = {
        itemVisiblePercentThreshold: 50,
    };

    const getItemLayout = useCallback(
        (data: any[], index: number) => ({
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
            <FlatList
                ref={flatListRef}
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
                    // Calculate animated scale and opacity based on scrollX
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
                                        zIndex: index === activeIndex ? 1 : 0,
                                        opacity,
                                        shadowOpacity: index === activeIndex ? 0.5 : 0.2,
                                        shadowRadius: index === activeIndex ? 12 : 4,
                                        borderWidth: 0,
                                        borderColor: 'transparent',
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
                                        onError={(e) => console.error('Error loading image in HeroSlider:', e.nativeEvent.error)}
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
                                    <View style={{flexDirection:'row',alignItems:'center',marginTop:4,alignSelf:'center',backgroundColor:'rgba(0,0,0,0.7)',borderRadius:8,paddingHorizontal:6,paddingVertical:2}}>
                                        <Text style={{color:'#FFD700',fontWeight:'bold',fontSize:13,marginRight:2}}>{item.vote_average?.toFixed(1) ?? ''}</Text>
                                        <Text style={{color:'#FFD700',fontSize:13}}>★</Text>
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
        height: ITEM_HEIGHT * ACTIVE_ITEM_SCALE + 80, // Increased height to accommodate larger active item
        width: '100%',
        marginBottom: 24,
        backgroundColor: Colors.background.dark,
    },
    flatListContent: {
        paddingHorizontal: MARGIN_HORIZONTAL,
        alignItems: 'center', // Center items vertically
    },
    slide: {
        width: ITEM_WIDTH,
        height: ITEM_HEIGHT,
        marginRight: SPACING,
        position: 'relative',
        borderRadius: 28, // More rounded edges
        overflow: 'hidden',
        backgroundColor: Colors.card.dark,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 10,
        // Add transition for smooth scaling
        transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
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
    watchButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary.dark,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginTop: 8,
    },
    watchButtonText: {
        color: '#fff',
        marginLeft: 6,
        fontWeight: '600',
    },
    pagination: {
        position: 'absolute',
        bottom: 20, // Adjusted position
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
        width: 24, // Made active dot wider
        height: 8, // Keep the same height
        borderRadius: 4, // Keep the same border radius
    },
});