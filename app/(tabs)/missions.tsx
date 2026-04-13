
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFetch } from '@/hooks/useFetch';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useMemo, useCallback } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';

interface Mission {
    id: number;
    documentId: string;
    title: string;
    description: string;
    type: string;
    reward_points: number;
}

interface MissionProgress {
    id: number;
    documentId: string;
    state: 'in_progress' | 'pending_admin' | 'completed';
    mission: { documentId: string };
}

export default function MissionsScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];
    const [activeTab, setActiveTab] = useState('available'); // available, in_progress, completed
    const [refreshing, setRefreshing] = useState(false);

    // Fetch all missions and user's progress
    const { data: missionsData, loading: missionsLoading, error: missionsError, refetch: refetchMissions } = useFetch<Mission[]>('missions?populate=*&sort=createdAt:desc');
    const { data: progressData, loading: progressLoading, error: progressError, refetch: refetchProgress } = useFetch<any>('mission-progresses?populate=*');

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([refetchMissions(), refetchProgress()]);
        setRefreshing(false);
    }, [refetchMissions, refetchProgress]);

    const isLoading = missionsLoading || progressLoading;
    const error = missionsError || progressError;

    // Memoize the filtered lists to avoid re-calculation on every render
    const { availableMissions, inProgressMissions, completedMissions } = useMemo(() => {
        const allMissions = missionsData || [];
        const allProgress: MissionProgress[] = (progressData?.data || progressData || []).filter(p => p.user?.id === user?.id);

        const completed = allMissions.filter(m => 
            allProgress.some(p => p.mission?.documentId === m.documentId && p.state === 'completed')
        );

        const inProgress = allMissions.filter(m => 
            allProgress.some(p => p.mission?.documentId === m.documentId && (p.state === 'in_progress' || p.state === 'pending_admin'))
        );
        
        const inProgressOrCompletedIds = new Set([...completed.map(m => m.documentId), ...inProgress.map(m => m.documentId)]);

        const available = allMissions.filter(m => !inProgressOrCompletedIds.has(m.documentId));

        return { 
            availableMissions: available, 
            inProgressMissions: inProgress, 
            completedMissions: completed 
        };
    }, [missionsData, progressData]);

    const renderMissionCard = (mission: Mission) => {
        const allProgress: MissionProgress[] = progressData?.data || progressData || [];
        const progress = allProgress.find(p => p.mission?.documentId === mission.documentId);
        const isCompleted = progress?.state === 'completed';
        const isPending = progress?.state === 'pending_admin';
        const isInProgress = progress?.state === 'in_progress';

        return (
            <TouchableOpacity 
                key={mission.id} 
                onPress={() => router.push({ pathname: '/mission-detail', params: { missionId: mission.documentId } })}
                style={[styles.missionCard, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7', opacity: isCompleted ? 0.6 : 1 }]}
            >
                <View style={[styles.iconContainer, { backgroundColor: isCompleted ? '#4CD964' : isPending ? themeColors.brandGold : isInProgress ? themeColors.brandRed : '#666' }]}>
                    <Ionicons name={isCompleted ? "checkmark-circle" : isPending ? "time" : isInProgress ? "flash" : "lock-open"} size={24} color="#FFF" />
                </View>
                <View style={styles.missionInfo}>
                    <ThemedText style={styles.missionTitle}>{mission.title}</ThemedText>
                    <ThemedText style={styles.missionDesc} numberOfLines={1}>{mission.description}</ThemedText>
                </View>
                <View style={styles.pointsBadge}>
                    <ThemedText style={styles.pointsText}>+{mission.reward_points}</ThemedText>
                </View>
            </TouchableOpacity>
        );
    };

    const renderTab = (tabName: 'available' | 'in_progress' | 'completed', title: string) => (
        <TouchableOpacity 
            style={[styles.tab, activeTab === tabName && styles.activeTab]}
            onPress={() => setActiveTab(tabName)}
        >
            <ThemedText style={[styles.tabText, activeTab === tabName && styles.activeTabText]}>{title}</ThemedText>
        </TouchableOpacity>
    );

    const missionsToDisplay = {
        available: availableMissions,
        in_progress: inProgressMissions,
        completed: completedMissions,
    }[activeTab];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
            <ThemedView style={styles.container}>
                <View style={styles.header}>
                    <ThemedText type="title">Mes Missions</ThemedText>
                    <ThemedText style={styles.subtitle}>Relevez les défis et gagnez des points</ThemedText>
                </View>

                <View style={styles.tabContainer}>
                    {renderTab('available', 'Disponibles')}
                    {renderTab('in_progress', 'En Cours')}
                    {renderTab('completed', 'Terminées')}
                </View>

                {isLoading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color={themeColors.brandRed} />
                    </View>
                ) : error ? (
                    <View style={styles.centerContainer}>
                        <ThemedText style={styles.errorText}>Erreur lors du chargement des missions</ThemedText>
                    </View>
                ) : (
                    <ScrollView 
                        contentContainerStyle={styles.scrollContent}
                        refreshControl={
                            <RefreshControl 
                                refreshing={refreshing} 
                                onRefresh={onRefresh} 
                                tintColor={themeColors.brandRed}
                                colors={[themeColors.brandRed]}
                            />
                        }
                    >
                        {missionsToDisplay.length === 0 ? (
                            <ThemedText style={styles.emptyText}>Aucune mission dans cette catégorie</ThemedText>
                        ) : (
                            missionsToDisplay.map((mission) => renderMissionCard(mission))
                        )}
                    </ScrollView>
                )}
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
    tabContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginHorizontal: 20,
        marginBottom: 20,
        backgroundColor: 'rgba(118, 118, 128, 0.12)',
        borderRadius: 10,
        padding: 4,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
        borderRadius: 8,
    },
    activeTab: {
        backgroundColor: '#636366',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    tabText: {
        fontWeight: '600',
    },
    activeTabText: {
        color: '#fff',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    missionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 16,
        marginBottom: 12,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    missionInfo: {
        flex: 1,
    },
    missionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    missionDesc: {
        fontSize: 13,
        opacity: 0.7,
        marginTop: 2,
    },
    pointsBadge: {
        backgroundColor: 'rgba(225, 172, 69, 0.2)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    pointsText: {
        color: '#E1AC45',
        fontWeight: 'bold',
        fontSize: 12,
    },
    emptyText: {
        textAlign: 'center',
        opacity: 0.5,
        marginTop: 40,
    },
    errorText: {
        color: 'red',
        textAlign: 'center',
        opacity: 0.8,
    },
});
