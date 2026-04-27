import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export function HeaderPersonnel() {
    const { user } = useAuth();
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    const getBadgeInfo = (points: number) => {
        if (points >= 1000) return { label: 'Elite', color: '#FFD700' };
        if (points >= 500) return { label: 'Gold', color: themeColors.brandGold };
        return { label: 'Silver', color: '#C0C0C0' };
    };

    const points = (user as any)?.points || 0;
    const badge = getBadgeInfo(points);

    return (
        <View style={styles.container}>
            <View>
                <ThemedText type="subtitle" style={styles.greeting}>
                    Bonjour
                </ThemedText>
                <ThemedText type="title" style={styles.name}>
                    {(user as any)?.prenom || user?.username || 'Athlète'} !
                </ThemedText>
            </View>
            <View style={[styles.badge, { backgroundColor: badge.color }]}>
                <ThemedText style={styles.badgeText}>Membre {badge.label}</ThemedText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    greeting: {
        fontSize: 16,
        opacity: 0.8,
    },
    name: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    badge: {
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 3,
    },
    badgeText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 12,
        textTransform: 'uppercase',
    },
});
