import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

// Try to import Liquid Glass, fallback if not available
let LiquidGlassView: any = View;
let isLiquidGlassSupported = false;

try {
    const liquidGlass = require('@callstack/liquid-glass');
    LiquidGlassView = liquidGlass.LiquidGlassView;
    isLiquidGlassSupported = liquidGlass.isLiquidGlassSupported;
} catch (e) {
    // Liquid Glass not available, use fallback
    console.log('Liquid Glass not available, using fallback');
}

interface LiquidGlassDemoProps {
    children?: React.ReactNode;
    style?: any;
}

/**
 * Liquid Glass Demo Component
 * 
 * This component showcases the iOS 26 Liquid Glass effect.
 * On iOS with Xcode 26+, it uses the native LiquidGlassView.
 * On other platforms, it falls back to a translucent blur effect.
 * 
 * Usage:
 * <LiquidGlassDemo style={{ width: 200, height: 100, borderRadius: 20 }}>
 *   <Text>Hello Liquid Glass!</Text>
 * </LiquidGlassDemo>
 */
export const LiquidGlassDemo: React.FC<LiquidGlassDemoProps> = ({ 
    children, 
    style 
}) => {
    const isIOS = Platform.OS === 'ios';
    const canUseLiquidGlass = isIOS && isLiquidGlassSupported;

    if (canUseLiquidGlass) {
        return (
            <LiquidGlassView
                style={[styles.liquidGlass, style]}
                effect="clear"
                interactive
            >
                {children}
            </LiquidGlassView>
        );
    }

    // Fallback for Android or older iOS
    return (
        <View style={[styles.fallback, style]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    liquidGlass: {
        // Liquid Glass handles the visual effect
        overflow: 'hidden',
    },
    fallback: {
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        borderWidth: 0.5,
        borderColor: 'rgba(255, 255, 255, 0.5)',
        borderRadius: 20,
        overflow: 'hidden',
        // Frosted glass effect for fallback
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
});

export default LiquidGlassDemo;
