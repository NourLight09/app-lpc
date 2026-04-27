import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');

interface LoyaltyCardProps {
    clientId?: string;
    hasScannedToday: boolean;
    onScanPress: () => void;
}

export function LoyaltyCard({
    clientId = 'LPC-2024-NRTH',
    hasScannedToday,
    onScanPress
}: LoyaltyCardProps) {
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    return (
        <View style={[styles.card, { backgroundColor: themeColors.brandBlue }]}>
            <View style={styles.cardHeader}>
                <View>
                    <ThemedText style={styles.cardTitle}>STATUT QUOTIDIEN</ThemedText>
                    <ThemedText style={styles.statusLabel}>
                        {hasScannedToday ? 'CHECK-IN EFFECTUÉ' : 'PRÊT POUR L\'ENTRAÎNEMENT'}
                    </ThemedText>
                </View>
                <ThemedText style={styles.clubName}>LPC</ThemedText>
            </View>

            <View style={styles.actionContainer}>
                {hasScannedToday ? (
                    <View style={styles.successContainer}>
                        <Ionicons name="checkmark-circle" size={60} color={themeColors.brandGold} />
                        <ThemedText style={styles.successText}>Passage validé</ThemedText>
                    </View>
                ) : (
                    <View style={styles.waitingContainer}>
                        <Ionicons name="time-outline" size={60} color="rgba(255,255,255,0.3)" />
                        <ThemedText style={styles.waitingText}>En attente de scan</ThemedText>
                    </View>
                )}
            </View>

            <View style={styles.footer}>
                <ThemedText style={styles.clientId}>{clientId}</ThemedText>
                <View style={[styles.activeIndicator, { backgroundColor: hasScannedToday ? themeColors.brandGold : '#666' }]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: width - 40,
        height: 220,
        borderRadius: 20,
        padding: 20,
        alignSelf: 'center',
        marginVertical: 20,
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardTitle: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
        opacity: 0.7,
        letterSpacing: 1,
    },
    statusLabel: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    clubName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '900',
    },
    actionContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    waitingContainer: {
        alignItems: 'center',
        opacity: 0.6,
    },
    waitingText: {
        color: '#FFF',
        fontSize: 14,
        marginTop: 10,
    },
    successContainer: {
        alignItems: 'center',
    },
    successText: {
        color: '#FFF',
        fontWeight: 'bold',
        marginTop: 5,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    clientId: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 2,
    },
    activeIndicator: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
});
