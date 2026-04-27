import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');

interface PointsCounterProps {
    currentPoints?: number;
    targetPoints?: number;
}

export function PointsCounter({
    currentPoints = 850,
    targetPoints = 1000
}: PointsCounterProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];
    const progress = currentPoints / targetPoints;

    return (
        <View style={styles.container}>
            <View style={styles.textContainer}>
                <ThemedText style={styles.label}>Points de fidélité</ThemedText>
                <ThemedText style={styles.status}>
                    {currentPoints} / {targetPoints} points
                </ThemedText>
            </View>

            <View style={styles.progressBarContainer}>
                <View style={[styles.progressBarBackground, { backgroundColor: colorScheme === 'dark' ? '#333' : '#E0E0E0' }]}>
                    <View
                        style={[
                            styles.progressBarFill,
                            {
                                width: `${progress * 100}%`,
                                backgroundColor: themeColors.brandRed
                            }
                        ]}
                    />
                </View>
            </View>

            <ThemedText style={styles.hint}>
                Plus que <ThemedText style={{ color: themeColors.brandGold, fontWeight: 'bold' }}>{targetPoints - currentPoints}</ThemedText> points avant votre prochain cadeau !
            </ThemedText>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 20,
        marginVertical: 10,
    },
    textContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 8,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
    },
    status: {
        fontSize: 14,
        opacity: 0.7,
    },
    progressBarContainer: {
        height: 12,
        width: '100%',
        marginBottom: 10,
    },
    progressBarBackground: {
        height: '100%',
        width: '100%',
        borderRadius: 6,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 6,
    },
    hint: {
        fontSize: 13,
        fontStyle: 'italic',
        textAlign: 'center',
        opacity: 0.8,
    },
});
