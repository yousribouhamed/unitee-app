import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    FlatList,
    TouchableOpacity,
    Dimensions,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Calculate column width to fit 5 items per row with proper spacing
const HORIZONTAL_PADDING = 20;
const ITEM_GAP = 16;
const NUM_COLUMNS = 5;
const ITEM_WIDTH = (SCREEN_WIDTH - (HORIZONTAL_PADDING * 2) - (ITEM_GAP * (NUM_COLUMNS - 1))) / NUM_COLUMNS;

interface Member {
    id: string;
    name: string;
    avatar: any; // ImageSourcePropType
}

interface ChapterMembersGridProps {
    members: Member[];
    totalCount: number;
    onMemberPress?: (member: Member) => void;
}

const ChapterMembersGrid: React.FC<ChapterMembersGridProps> = ({
    members,
    totalCount,
    onMemberPress,
}) => {
    const renderMemberItem = ({ item }: { item: Member }) => (
        <TouchableOpacity
            style={styles.memberItem}
            onPress={() => onMemberPress?.(item)}
            activeOpacity={0.7}
        >
            <Image source={item.avatar} style={styles.avatar} />
            <Text style={styles.memberName} numberOfLines={1}>
                {item.name}
            </Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header with total count */}
            <View style={styles.header}>
                <Text style={styles.headerLabel}>All Members</Text>
                <Text style={styles.headerCount}>{totalCount}</Text>
            </View>

            {/* Members Grid */}
            <FlatList
                data={members}
                renderItem={renderMemberItem}
                keyExtractor={(item) => item.id}
                numColumns={NUM_COLUMNS}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.gridContent}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    headerLabel: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#668091',
        lineHeight: 14,
    },
    headerCount: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#3F52FF',
        lineHeight: 14,
    },
    gridContent: {
        gap: 16,
    },
    row: {
        justifyContent: 'space-between',
        gap: ITEM_GAP,
    },
    memberItem: {
        width: ITEM_WIDTH,
        alignItems: 'center',
        gap: 8,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#F3F4F6',
    },
    memberName: {
        fontSize: 14,
        fontFamily: 'InstrumentSans_500Medium',
        color: '#000000',
        textAlign: 'center',
        lineHeight: 14,
    },
});

export default ChapterMembersGrid;
