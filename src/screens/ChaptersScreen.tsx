import React, { useState } from 'react';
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

import { useLocalization } from '../localization/LocalizationContext';
import { RootStackParamList } from '../navigation';
import { useTheme } from '../theme/ThemeContext';
import { useData, Chapter as PortalChapter } from '../services/DataContext';
import ChapterCard from '../components/ChapterCard';
import GridChapterCard from '../components/GridChapterCard';

/* ── SVG Icons ── */
const backArrowSvg = `<svg width="6" height="10" viewBox="0 0 6 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 9L1 5L5 1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const searchIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" stroke="#859BAB" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const listViewSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 4H14M2 8H14M2 12H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const gridViewSvg = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 2V14M2 8H14M3.33333 2H12.6667C13.403 2 14 2.59695 14 3.33333V12.6667C14 13.403 13.403 14 12.6667 14H3.33333C2.59695 14 2 13.403 2 12.6667V3.33333C2 2.59695 2.59695 2 3.33333 2Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ── Placeholder image for chapters without a cover ── */
const chapterPlaceholder = require('../../assets/onboarding_bg.png');

type ViewMode = 'list' | 'grid';

export default function ChaptersScreen() {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const insets = useSafeAreaInsets();
    const { t, isRTL } = useLocalization();
    const { primaryColor } = useTheme();
    const { chapters, isLoadingChapters, fetchChapters } = useData();
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<ViewMode>('list');

    const handleBackPress = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            (navigation as any).navigate('Home');
        }
    };

    const mainChapter = chapters.find(c => c.isMain);
    const otherChapters = chapters.filter(c => !c.isMain && c.chapterName.toLowerCase().includes(searchQuery.toLowerCase()));

    const renderChapterItem = ({ item }: { item: PortalChapter }) => (
        <ChapterCard
            chapter={item}
            style={{ marginBottom: 16 }}
            onPress={() => {
                navigation.navigate('ChapterDetail', {
                    id: item.id,
                    chapterName: item.chapterName,
                    image: item.image,
                    localImage: item.localImage,
                    memberCount: item.teamMemberCount || item.memberCount,
                    followerCount: item.followerCount,
                    eventCount: item.eventCount,
                    matchCount: item.matchCount,
                    description: item.description,
                });
            }}
        />
    );

    const renderGridItem = ({ item }: { item: PortalChapter }) => {
        return (
            <GridChapterCard
                chapter={item}
                onPress={() => {
                    navigation.navigate('ChapterDetail', {
                        id: item.id,
                        chapterName: item.chapterName,
                        image: item.image,
                        localImage: item.localImage,
                        memberCount: item.teamMemberCount || item.memberCount,
                        followerCount: item.followerCount,
                        eventCount: item.eventCount,
                        matchCount: item.matchCount,
                        description: item.description,
                    });
                }}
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
                        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                            <SvgXml xml={backArrowSvg} width={6} height={10} style={isRTL && { transform: [{ rotate: '180deg' }] }} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.headerTitle}>{t('Chapters')}</Text>
                    <View style={styles.headerRight} />
                </View>
            </View>

            {/* Search Bar with View Toggle */}
            <View style={styles.searchContainer}>
                <View style={[styles.searchRow, isRTL && styles.searchRowRTL]}>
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

                    {/* View Toggle Buttons */}
                    <View style={styles.viewToggle}>
                        <TouchableOpacity
                            style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
                            onPress={() => setViewMode('list')}
                            activeOpacity={0.7}
                        >
                            <SvgXml xml={listViewSvg.replace(/currentColor/g, viewMode === 'list' ? '#FFFFFF' : '#22292F')} width={16} height={16} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.viewButton, viewMode === 'grid' && styles.viewButtonActive]}
                            onPress={() => setViewMode('grid')}
                            activeOpacity={0.7}
                        >
                            <SvgXml xml={gridViewSvg.replace(/currentColor/g, viewMode === 'grid' ? '#FFFFFF' : '#22292F')} width={16} height={16} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={isLoadingChapters} onRefresh={fetchChapters} tintColor={primaryColor} />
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
                            style={styles.viewChapterButton}
                            activeOpacity={0.8}
                            onPress={() => {
                                navigation.navigate('ChapterDetail', {
                                    id: mainChapter.id,
                                    chapterName: mainChapter.chapterName,
                                    image: mainChapter.image,
                                    localImage: mainChapter.localImage,
                                    memberCount: mainChapter.memberCount,
                                    followerCount: mainChapter.followerCount,
                                    eventCount: mainChapter.eventCount,
                                    matchCount: mainChapter.matchCount,
                                    description: mainChapter.description,
                                });
                            }}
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
        backgroundColor: '#3F52FF',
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
    backButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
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
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        borderWidth: 1,
        borderColor: '#D5DDE2',
        gap: 8,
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
    viewToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    viewButton: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D5DDE2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewButtonActive: {
        backgroundColor: '#3F52FF',
        borderColor: '#3F52FF',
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
        backgroundColor: '#3F52FF',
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
