import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFetch } from '@/hooks/useFetch';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Dimensions, SafeAreaView, ScrollView, StyleSheet, View, RefreshControl } from 'react-native';

const { width } = Dimensions.get('window');

interface MissionProgress {
    id: number;
    createdAt: string;
    state: string;
    mission: { title: string, documentId: string } | null;
}

export default function StatsScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];
    const [refreshing, setRefreshing] = useState(false);

    // En Strapi 5 avec le fix Controller, la route mission-progresses ne renvoie QUE celles du user courant
    const { data: progressData, refetch } = useFetch<any>('mission-progresses?populate=*');

    const onRefresh = async () => {
        setRefreshing(true);
        if (refetch) await refetch();
        setRefreshing(false);
    };

    const stats = useMemo(() => {
        const progresses: MissionProgress[] = progressData?.data || progressData || [];

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const startOfWeek = new Date(now);
        // Lundi = premier jour de la semaine
        const day = startOfWeek.getDay() || 7;
        if (day !== 1) startOfWeek.setHours(-24 * (day - 1));
        startOfWeek.setHours(0, 0, 0, 0);

        let sessionsMonth = 0;
        let sessionsWeek = 0;
        const weekDays = [0, 0, 0, 0, 0, 0, 0]; // L, M, M, J, V, S, D
        const achievements: any[] = [];

        progresses.forEach(p => {
            const d = new Date(p.createdAt);
            if (d >= startOfMonth) sessionsMonth++;
            if (d >= startOfWeek) {
                sessionsWeek++;
                // Update chart bar array
                const dDay = d.getDay(); // 0 = Sunday, 1 = Monday
                const arrayIndex = dDay === 0 ? 6 : dDay - 1;
                weekDays[arrayIndex] += 1;
            }

            // Consider completed missions as achievements
            if (p.state === 'completed' && p.mission) {
                achievements.push({
                    id: p.id,
                    title: p.mission.title,
                    date: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
                });
            }
        });

        // Normalize weekDays for the chart to max 100
        const maxDay = Math.max(...weekDays, 1);
        const normalizedChart = weekDays.map(val => (val / maxDay) * 100);

        return {
            month: sessionsMonth,
            week: sessionsWeek,
            chart: normalizedChart,
            achievements: achievements.slice(0, 5) // top 5 recent
        };
    }, [progressData]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
            <ThemedView style={styles.container}>
                <View style={styles.header}>
                    <ThemedText type="title">Mon Évolution</ThemedText>
                    <ThemedText style={styles.subtitle}>Suivi de votre activité au club</ThemedText>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={themeColors.brandRed} />
                    }
                >
                    {/* Summary Cards */}
                    <View style={styles.summaryGrid}>
                        <View style={[styles.statBox, { backgroundColor: themeColors.brandBlue }]}>
                            <ThemedText style={styles.statValue}>{stats.month}</ThemedText>
                            <ThemedText style={styles.statLabel}>Activités ce mois</ThemedText>
                        </View>
                        <View style={[styles.statBox, { backgroundColor: themeColors.brandRed }]}>
                            <ThemedText style={styles.statValue}>{stats.week}</ThemedText>
                            <ThemedText style={styles.statLabel}>Cette semaine</ThemedText>
                        </View>
                    </View>

                    {/* Dynamic Chart */}
                    <View style={[styles.chartContainer, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                        <ThemedText style={styles.sectionTitle}>FRÉQUENCE HEBDOMADAIRE</ThemedText>
                        <View style={styles.barGrid}>
                            {stats.chart.map((h, i) => (
                                <View key={i} style={styles.barContainer}>
                                    <View style={[styles.bar, { height: Math.max(h, 4), backgroundColor: themeColors.brandGold, opacity: h === 0 ? 0.3 : 1 }]} />
                                    <ThemedText style={styles.dayText}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'][i]}</ThemedText>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Real Achievements */}
                    <ThemedText style={styles.sectionTitle}>VOS ACCOMPLISSEMENTS</ThemedText>
                    <View style={styles.achievementsList}>
                        {stats.achievements.length > 0 ? (
                            stats.achievements.map((ach) => (
                                <View key={ach.id} style={styles.achievementItem}>
                                    <View style={[styles.achievementIcon, { backgroundColor: '#E1AC45' }]}>
                                        <Ionicons name="trophy" size={24} color="#FFF" />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <ThemedText style={styles.achievementName}>{ach.title}</ThemedText>
                                        <ThemedText style={styles.achievementDate}>Complété le {ach.date}</ThemedText>
                                    </View>
                                </View>
                            ))
                        ) : (
                            <View style={{ padding: 20, alignItems: 'center', opacity: 0.5 }}>
                                <Ionicons name="sad-outline" size={40} color={themeColors.text} style={{ marginBottom: 10 }} />
                                <ThemedText style={{ textAlign: 'center' }}>Aucun accomplissement validé pour l’instant.</ThemedText>
                            </View>
                        )}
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
