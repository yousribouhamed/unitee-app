import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    Platform,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView, SFSymbol } from 'expo-symbols';
import { Ionicons } from '@expo/vector-icons';

import { useLocalization } from '../localization/LocalizationContext';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../theme/ThemeContext';
import { useData, Chapter as PortalChapter } from '../services/DataContext';
import ChapterCard from '../components/ChapterCard';
import GridChapterCard from '../components/GridChapterCard';
import ChapterViewModal from '../components/ChapterViewModal';

/* ── SVG Icons ── */
const searchIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

let LiquidGlassView: any = null;
let isLiquidGlassSupported = false;
if (Platform.OS === 'ios') {
    try {
        const liquidGlass = require('@callstack/liquid-glass');
        LiquidGlassView = liquidGlass.LiquidGlassView;
        isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
    } catch (e) {
        // Liquid Glass not available
    }
}

interface GlassIconButtonProps {
    onPress?: () => void;
    iosSymbol?: SFSymbol;
    androidIcon?: keyof typeof Ionicons.glyphMap;
    size?: number;
}

const GlassIconButton = ({ onPress, iosSymbol, androidIcon, size = 20 }: GlassIconButtonProps) => {
    const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;

    const iconContent = Platform.OS === 'ios' && iosSymbol ? (
        <SymbolView
            name={iosSymbol}
            size={size}
            type="monochrome"
            tintColor="#FFFFFF"
            style={{ width: size, height: size }}
        />
    ) : androidIcon ? (
        <Ionicons name={androidIcon} size={size} color="#FFFFFF" />
    ) : null;

    if (canUseLiquidGlass) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
                <LiquidGlassView style={styles.circleButton} effect="clear" interactive>
                    {iconContent}
                </LiquidGlassView>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.circleButton}>
            {iconContent}
        </TouchableOpacity>
    );
};



/* ── Placeholder image for chapters without a cover ── */
const chapterPlaceholder = require('../../assets/onboarding_bg.png');

type ViewMode = 'list' | 'grid';

type ChapterActivity = {
    id: string;
    title: string;
    date: string;
    type: 'Event' | 'Match';
};

const canonicalizeChapterName = (value?: string | null): string =>
    (value || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/(?:\s+chapter)+$/i, '')
        .trim();

const formatActivityDate = (value?: string): string => {
    if (!value) return 'Date TBA';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Date TBA';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function ChaptersScreen() {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { chapters, events, isLoadingChapters, fetchChapters, fetchEvents } = useData();
    const canUseLiquidGlassInput = Platform.OS === 'ios' && isLiquidGlassSupported && LiquidGlassView;
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [selectedChapter, setSelectedChapter] = useState<PortalChapter | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);

    const handleBackPress = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as any).navigate('Home');
        }
    };

    const handleViewChapter = (chapter: PortalChapter) => {
        navigation.navigate('ChapterDetail', {
            id: chapter.id,
            chapterName: chapter.chapterName,
            image: chapter.image,
            localImage: chapter.localImage,
            memberCount: chapter.memberCount || chapter.teamMemberCount || 0,
            followerCount: chapter.followerCount || 0,
            eventCount: chapter.eventCount || 0,
            matchCount: chapter.matchCount || 0,
            description: chapter.description,
            city: chapter.city,
            country: chapter.country,
        });
    };

    const mainChapter = chapters.find(c => c.isMain);
    const otherChapters = chapters.filter(c => !c.isMain && c.chapterName.toLowerCase().includes(searchQuery.toLowerCase()));

    const chapterActivitiesMap = useMemo(() => {
        const result = new Map<string, ChapterActivity[]>();

        chapters.forEach((chapter) => {
            const chapterNameKey = canonicalizeChapterName(chapter.chapterName);

            const activities = events
                .filter((event) => {
                    if (event.chapterId && event.chapterId === chapter.id) return true;
                    return canonicalizeChapterName(event.chapter) === chapterNameKey;
                })
                .map((event) => ({
                    id: event.id,
                    title: event.title || 'Untitled Activity',
                    date: formatActivityDate(event.startDate),
                    type: (event.eventType === 'match' ? 'Match' : 'Event') as 'Match' | 'Event',
                    sortKey: new Date(event.startDate).getTime(),
                }))
                .sort((a, b) => {
                    if (Number.isNaN(a.sortKey) && Number.isNaN(b.sortKey)) return 0;
                    if (Number.isNaN(a.sortKey)) return 1;
                    if (Number.isNaN(b.sortKey)) return -1;
                    return a.sortKey - b.sortKey;
                })
                .map(({ sortKey, ...activity }) => activity);

            result.set(chapter.id, activities);
        });

        return result;
    }, [chapters, events]);

    const renderChapterItem = ({ item }: { item: PortalChapter }) => (
        <ChapterCard
            chapter={item}
            activities={chapterActivitiesMap.get(item.id) || []}
            style={{ marginBottom: 16 }}
            onPress={() => handleViewChapter(item)}
        />
    );

    const renderGridItem = ({ item }: { item: PortalChapter }) => {
        return (
            <GridChapterCard
                chapter={item}
                onPress={() => handleViewChapter(item)}
            />
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={[styles.headerContainer, { paddingTop: insets.top }]}>
                <View style={[styles.headerBackground, { backgroundColor: primaryColor }]} />
                <View style={[styles.headerContent, isRTL && styles.headerRTL]}>
                    <View style={styles.headerLeft}>
                        <GlassIconButton
                            onPress={handleBackPress}
                            iosSymbol={isRTL ? 'chevron.right' : 'chevron.left'}
                            androidIcon={isRTL ? 'chevron-forward' : 'chevron-back'}
                            size={20}
                        />
                    </View>
                    <Text style={styles.headerTitle}>{t('Chapters')}</Text>
                    <View style={styles.headerRight} />
                </View>
            </View>

            {/* Search Bar with View Toggle */}
            <View style={styles.searchContainer}>
                <View style={[styles.searchRow, isRTL && styles.searchRowRTL]}>
                    {canUseLiquidGlassInput ? (
                        <LiquidGlassView style={styles.searchLiquidGlass} effect="regular" interactive>
                            <View style={[styles.searchBar, styles.searchBarLiquid, isRTL && styles.searchBarRTL]}>
                                <SvgXml xml={searchIconSvg} width={20} height={20} />
                                <TextInput
                                    style={[styles.searchInput, isRTL && styles.searchInputRTL]}
                                    placeholder={t('Search Chapters .. ')}
                                    placeholderTextColor="#859BAB"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                            </View>
                        </LiquidGlassView>
                    ) : (
                        <View style={[styles.searchBar, isRTL && styles.searchBarRTL]}>
                            <SvgXml xml={searchIconSvg} width={20} height={20} />
                            <TextInput
                                style={[styles.searchInput, isRTL && styles.searchInputRTL]}
                                placeholder={t('Search Chapters .. ')}
                                placeholderTextColor="#859BAB"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                            />
                        </View>
                    )}

                    <View style={[styles.viewModeGroup, isRTL && styles.searchRowRTL]}>
                        <TouchableOpacity
                            style={[
                                styles.viewModeButton,
                                viewMode === 'list' && styles.viewModeButtonActive,
                            ]}
                            onPress={() => setViewMode('list')}
                            activeOpacity={0.7}
                        >
                            {Platform.OS === 'ios' ? (
                                <SymbolView
                                    name={'list.bullet' as SFSymbol}
                                    size={19}
                                    type="monochrome"
                                    tintColor={viewMode === 'list' ? primaryColor : '#22292F'}
                                />
                            ) : (
                                <Ionicons
                                    name="list"
                                    size={20}
                                    color={viewMode === 'list' ? primaryColor : '#22292F'}
                                />
                            )}
                        </TouchableOpacity>
                        <View style={styles.viewModeDivider} />
                        <TouchableOpacity
                            style={[
                                styles.viewModeButton,
                                viewMode === 'grid' && styles.viewModeButtonActive,
                            ]}
                            onPress={() => setViewMode('grid')}
                            activeOpacity={0.7}
                        >
                            {Platform.OS === 'ios' ? (
                                <SymbolView
                                    name={'square.grid.2x2' as SFSymbol}
                                    size={19}
                                    type="monochrome"
                                    tintColor={viewMode === 'grid' ? primaryColor : '#22292F'}
                                />
                            ) : (
                                <Ionicons
                                    name="grid-outline"
                                    size={20}
                                    color={viewMode === 'grid' ? primaryColor : '#22292F'}
                                />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={isLoadingChapters}
                        onRefresh={() => {
                            void fetchEvents();
                            void fetchChapters();
                        }}
                        tintColor={primaryColor}
                    />
                }
            >
                {/* Loading state */}
                {isLoadingChapters && chapters.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <ActivityIndicator size="large" color={primaryColor} />
                    </View>
                )}

                {/* Empty state */}
                {!isLoadingChapters && chapters.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>{t('No chapters available yet')}</Text>
                    </View>
                )}

                {/* Main Chapter Card */}
                {mainChapter && (
                    <View style={styles.mainChapterContainer}>
                        <View style={styles.mainChapterCard}>
                            <Image source={mainChapter.localImage || (mainChapter.image ? { uri: mainChapter.image } : chapterPlaceholder)} style={styles.mainChapterImage} resizeMode="cover" />
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.8)']}
                                style={styles.imageOverlay}
                            >
                                <View style={styles.mainChapterInfo}>
                                    <View style={styles.badgeContainer}>
                                        <Text style={styles.badgeText}>{t('Main Chapter')}</Text>
                                    </View>
                                    <Text style={styles.mainChapterName}>{mainChapter.chapterName}</Text>
                                    <Text style={styles.mainChapterStats}>
                                        {`${mainChapter.teamMemberCount || mainChapter.memberCount || 0} ${t('Members')} • ${mainChapter.eventCount} ${t('Events')}`}
                                    </Text>
                                </View>
                            </LinearGradient>
                        </View>
                        <TouchableOpacity
                            style={[styles.viewChapterButton, { backgroundColor: primaryColor }]}
                            activeOpacity={0.8}
                            onPress={() => handleViewChapter(mainChapter)}
                        >
                            <Text style={styles.viewChapterButtonText}>{t('View Chapter')}</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Other Chapters - List or Grid View */}
                {otherChapters.length > 0 && (
                    <View style={styles.otherChaptersContainer}>

                        {viewMode === 'list' ? (
                            <FlatList
                                data={otherChapters}
                                renderItem={renderChapterItem}
                                keyExtractor={(item) => item.id}
                                scrollEnabled={false}
                            />
                        ) : (
                            <View style={styles.gridContainer}>
                                {otherChapters.map((item) => (
                                    <View key={item.id} style={styles.gridItemWrapper}>
                                        {renderGridItem({ item })}
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>


        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    headerContainer: {
        height: 132,
        width: '100%',
        position: 'relative',
        marginBottom: 24,
        justifyContent: 'flex-end',
        paddingBottom: 16,
    },
    headerBackground: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#CBD5E1',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        width: '100%',
    },
    headerRTL: {
        flexDirection: 'row-reverse',
    },
    headerLeft: {
        width: 44,
        height: 44,
        alignItems: 'flex-start',
        justifyContent: 'center',
    },
    headerRight: {
        width: 44,
        height: 44,
    },
    circleButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    headerTitle: {
        fontSize: 18,
        fontFamily: 'InstrumentSans-SemiBold',
        color: '#FFFFFF',
        textAlign: 'center',
        flex: 1,
    },
    searchContainer: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    searchRowRTL: {
        flexDirection: 'row-reverse',
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        gap: 8,
    },
    searchLiquidGlass: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    searchBarLiquid: {
        backgroundColor: '#FFFFFF',
        borderColor: 'rgba(255,255,255,0.45)',
    },
    searchBarRTL: {
        flexDirection: 'row-reverse',
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#1D2939',
        height: '100%',
    },
    searchInputRTL: {
        textAlign: 'right',
    },
    viewModeGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 36,
        borderRadius: 18,
        paddingHorizontal: 2,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        backgroundColor: '#F5F7FA',
    },
    viewModeButton: {
        width: 40,
        height: 36,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewModeButtonActive: {
        backgroundColor: 'transparent',
    },
    viewModeDivider: {
        width: 1,
        height: 18,
        backgroundColor: '#D5DDE2',
    },

    scrollContent: {
        paddingBottom: 24,
    },
    mainChapterContainer: {
        paddingHorizontal: 16,
        marginBottom: 24,
        gap: 16,
    },
    mainChapterCard: {
        height: 200,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#F2F4F7',
    },
    mainChapterImage: {
        width: '100%',
        height: '100%',
    },
    imageOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        padding: 16,
    },
    mainChapterInfo: {
        gap: 4,
    },
    badgeContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        alignSelf: 'flex-start',
        marginBottom: 4,
    },
    badgeText: {
        fontSize: 12,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
    mainChapterName: {
        fontSize: 20,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#FFFFFF',
    },
    mainChapterStats: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#D5DDE2',
    },
    viewChapterButton: {
        backgroundColor: '#CBD5E1',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
    },
    viewChapterButtonText: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#FFFFFF',
    },
    otherChaptersContainer: {
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_600SemiBold',
        color: '#1D2939',
        marginBottom: 12,
    },
    textRTL: {
        textAlign: 'right',
    },
    // Grid View Styles
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    gridItemWrapper: {
        width: '48%',
        marginBottom: 12,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#859BAB',
    },
});
