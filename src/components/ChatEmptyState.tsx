import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

interface ChatEmptyStateProps {
    name: string;
    avatarUrl?: string;
}

export default function ChatEmptyState({ name, avatarUrl }: ChatEmptyStateProps) {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Image
                    source={{
                        uri: avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FFD7BE&color=fff`
                    }}
                    style={styles.avatar}
                />
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.helperText}>you can start the chat now ...</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    content: {
        alignItems: 'center',
        gap: 8, // From Figma var(--spacing/space-xs, 8px)
    },
    avatar: {
        width: 64, // From Figma
        height: 64,
        borderRadius: 32,
        // Figma has 8px gap between elements. Avatar -> Name -> Text.
    },
    name: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_700Bold',
        color: '#000000',
        lineHeight: 20, // Approx for 16px text
    },
    helperText: {
        fontSize: 16,
        fontFamily: 'InstrumentSans_400Regular', // Figma says SF Pro Display Regular, but project uses Instrument Sans usually?
        // ChatDetailScreen uses InstrumentSans. Figma design context showed "SF Pro Display" for the helper text but "Instrument Sans" for the name.
        // I should probably stick to the app's font system (Instrument Sans) unless explicitly told otherwise, to keep consistency.
        // Actually, let's stick to InstrumentSans_400Regular for consistency.
        color: '#859BAB', // From Figma var(--colors/gray/400)
        lineHeight: 20,
    }
});
