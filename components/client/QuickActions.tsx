import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');
const cardWidth = (width - 60) / 2;

interface ActionItem {
    id: string;
    title: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
}

const ACTIONS: ActionItem[] = [
    { id: '1', title: 'Réserver un cours', icon: 'calendar', color: '#2F414C' },
    { id: '2', title: 'Parrainer un ami', icon: 'person-add', color: '#BC0A0A' },
    { id: '3', title: 'Mes Défis', icon: 'trophy', color: '#E1AC45' },
    { id: '4', title: 'Mon Abonnement', icon: 'card', color: '#2F414C' },
];

export function QuickActions() {
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    return (
        <View style={styles.grid}>
            {ACTIONS.map((action) => (
                <Pressable
                    key={action.id}
                    style={({ pressed }) => [
                        styles.card,
                        { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' },
                        pressed && styles.pressed
                    ]}
                >
                    <View style={[styles.iconContainer, { backgroundColor: action.color }]}>
                        <Ionicons name={action.icon} size={24} color="#FFF" />
                    </View>
                    <ThemedText style={styles.title}>{action.title}</ThemedText>
                </Pressable>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        padding: 10,
        gap: 20,
        marginTop: 10,
    },
    card: {
        width: cardWidth,
        height: 110,
        borderRadius: 16,
        padding: 15,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    title: {
        fontSize: 12,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    pressed: {
        opacity: 0.7,
        transform: [{ scale: 0.98 }],
    },
});
