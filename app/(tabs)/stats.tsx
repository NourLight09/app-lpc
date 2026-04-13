import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
            <ThemedView style={styles.container}>
                <View style={styles.header}>
                    <ThemedText type="title">Mon Évolution</ThemedText>
                    <ThemedText style={styles.subtitle}>Suivi de votre activité au club</ThemedText>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Summary Cards */}
                    <View style={styles.summaryGrid}>
                        <View style={[styles.statBox, { backgroundColor: themeColors.brandBlue }]}>
                            <ThemedText style={styles.statValue}>12</ThemedText>
                            <ThemedText style={styles.statLabel}>Sessions ce mois</ThemedText>
                        </View>
                        <View style={[styles.statBox, { backgroundColor: themeColors.brandRed }]}>
                            <ThemedText style={styles.statValue}>3</ThemedText>
                            <ThemedText style={styles.statLabel}>Cette semaine</ThemedText>
                        </View>
                    </View>

                    {/* Placeholder for Chart */}
                    <View style={[styles.chartContainer, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                        <ThemedText style={styles.sectionTitle}>FRÉQUENCE HEBDOMADAIRE</ThemedText>
                        <View style={styles.barGrid}>
                            {[60, 40, 90, 70, 30, 80, 50].map((h, i) => (
                                <View key={i} style={styles.barContainer}>
                                    <View style={[styles.bar, { height: h, backgroundColor: themeColors.brandGold }]} />
                                    <ThemedText style={styles.dayText}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'][i]}</ThemedText>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Achievements */}
                    <ThemedText style={styles.sectionTitle}>VOS ACCOMPLISSEMENTS</ThemedText>
                    <View style={styles.achievementsList}>
                        <View style={styles.achievementItem}>
                            <View style={[styles.achievementIcon, { backgroundColor: '#E1AC45' }]}>
                                <Ionicons name="trophy" size={24} color="#FFF" />
                            </View>
                            <View>
                                <ThemedText style={styles.achievementName}>30 Jours de suite</ThemedText>
                                <ThemedText style={styles.achievementDate}>Débloqué le 10 Mars</ThemedText>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </ThemedView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
    },
    subtitle: {
        opacity: 0.7,
        marginTop: 5,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 0,
    },
    summaryGrid: {
        flexDirection: 'row',
        gap: 15,
        marginBottom: 20,
    },
    statBox: {
        flex: 1,
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
    },
    statValue: {
        color: '#FFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    statLabel: {
        color: '#FFF',
        fontSize: 12,
        opacity: 0.8,
        marginTop: 5,
        textAlign: 'center',
    },
    chartContainer: {
        padding: 20,
        borderRadius: 20,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        opacity: 0.5,
        marginBottom: 20,
        letterSpacing: 1,
    },
    barGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 120,
    },
    barContainer: {
        alignItems: 'center',
        gap: 10,
    },
    bar: {
        width: 25,
        borderRadius: 5,
    },
    dayText: {
        fontSize: 12,
        fontWeight: 'bold',
        opacity: 0.7,
    },
    achievementsList: {
        marginTop: 10,
    },
    achievementItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
        marginBottom: 15,
    },
    achievementIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    achievementName: {
        fontWeight: 'bold',
    },
    achievementDate: {
        fontSize: 12,
        opacity: 0.6,
    }
});
