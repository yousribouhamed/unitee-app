import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { SvgXml } from 'react-native-svg';

// Custom SVGs for List and Grid icons based on Figma design
const listIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M6.66667 5H17.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M6.66667 10H17.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M6.66667 15H17.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M2.5 5H2.50833" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M2.5 10H2.50833" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M2.5 15H2.50833" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const gridIconSvg = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.33333 2.5H4.16667C3.24619 2.5 2.5 3.24619 2.5 4.16667V8.33333C2.5 9.25381 3.24619 10 4.16667 10H8.33333C9.25381 10 10 9.25381 10 8.33333V4.16667C10 3.24619 9.25381 2.5 8.33333 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M15.8333 2.5H11.6667C10.7462 2.5 10 3.24619 10 4.16667V8.33333C10 9.25381 10.7462 10 11.6667 10H15.8333C16.7538 10 17.5 9.25381 17.5 8.33333V4.16667C17.5 3.24619 16.7538 2.5 15.8333 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M8.33333 10H4.16667C3.24619 10 2.5 10.7462 2.5 11.6667V15.8333C2.5 16.7538 3.24619 17.5 4.16667 17.5H8.33333C9.25381 17.5 10 16.7538 10 15.8333V11.6667C10 10.7462 9.25381 10 8.33333 10Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M15.8333 10H11.6667C10.7462 10 10 10.7462 10 11.6667V15.8333C10 16.7538 10.7462 17.5 11.6667 17.5H15.8333C16.7538 17.5 17.5 16.7538 17.5 15.8333V11.6667C17.5 10.7462 16.7538 10 15.8333 10Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

interface ViewToggleProps {
    view: 'list' | 'grid';
    onToggle: (view: 'list' | 'grid') => void;
}

export default function ViewToggle({ view, onToggle }: ViewToggleProps) {
    // Animation for the indicator
    const animatedValue = React.useRef(new Animated.Value(view === 'list' ? 0 : 1)).current;

    useEffect(() => {
        Animated.timing(animatedValue, {
            toValue: view === 'list' ? 0 : 1,
            duration: 200,
            useNativeDriver: false, // width/left layout animation not supported by native driver
        }).start();
    }, [view]);

    return (
        <View style={styles.container}>
            {/* Background Indicator */}
            <Animated.View
                style={[
                    styles.indicator,
                    {
                        left: animatedValue.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['2%', '52%'], // Adjust based on padding/container width
                        }),
                    },
                ]}
            />

            {/* List Button */}
            <TouchableOpacity
                style={styles.button}
                onPress={() => onToggle('list')}
                activeOpacity={0.7}
            >
                <SvgXml
                    xml={listIconSvg}
                    width={20}
                    height={20}
                    color={view === 'list' ? '#3F52FF' : '#668091'}
                />
            </TouchableOpacity>

            {/* Grid Button */}
            <TouchableOpacity
                style={styles.button}
                onPress={() => onToggle('grid')}
                activeOpacity={0.7}
            >
                <SvgXml
                    xml={gridIconSvg}
                    width={20}
                    height={20}
                    color={view === 'grid' ? '#3F52FF' : '#668091'}
                />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: '#F9FAFB',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ECEFF2',
        padding: 2,
        width: 80, // Fixed width based on Figma (approx)
        height: 36,
    },
    button: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    indicator: {
        position: 'absolute',
        width: '46%',
        height: '86%', // slightly smaller than container
        top: '7%',
        backgroundColor: '#FFFFFF',
        borderRadius: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 1,
    },
});
