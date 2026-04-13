import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFetch } from '@/hooks/useFetch';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '@/services/api';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';

interface MissionStep {
    id: number;
    documentId: string;
    step_number: number;
    description: string;
}

interface MissionProgress {
    id: number;
    documentId: string;
    state: 'in_progress' | 'pending_admin' | 'completed';
    user: { id: number };
}

interface Mission {
    id: number;
    documentId: string;
    title: string;
    description: string;
    type: string;
    reward_points: number;
    steps?: MissionStep[];
}

export default function MissionDetailScreen() {
    const { missionId } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuth();
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];
    const [isStarting, setIsStarting] = useState(false);

    // Récupérer la mission avec ses étapes
    const { data: mission, loading: missionLoading } = useFetch<Mission>(`missions/${missionId}?populate=steps`);

    // Récupérer la progression de l'utilisateur pour cette mission
    const { data: progressData, loading: progressLoading } = useFetch<any>(
        user ? `mission-progresses?populate=*` : ''
    );

    const handleStartMission = async () => {
        if (!user || !mission) return;
        setIsStarting(true);
        try {
            console.log('[DEBUG] Starting mission for user:', user.id, 'mission:', mission.id);
            const payload = {
                data: {
                    user: user.id,
                    mission: mission.id,
                    state: 'in_progress'
                }
            };

            await apiClient.post('/mission-progresses', payload);
            Alert.alert('Mission commencée !', 'Vous participez maintenant à cette mission.');
            router.replace('/(tabs)/missions'); // Force refresh en changeant de route
        } catch (error: any) {
            console.error("Failed to start mission:", error.response?.data || error.message);
            Alert.alert('Erreur', 'Impossible de participer à cette mission. Vérifiez que vous n\'avez pas déjà commencé.');
        } finally {
            setIsStarting(false);
        }
    };

    const handleRequestValidation = async () => {
        if (!progress) return;
        setIsStarting(true);
        try {
            const payload = {
                data: {
                    state: 'pending_admin'
                }
            };
            await apiClient.put(`/mission-progresses/${progress.documentId}`, payload);
            Alert.alert('Demande envoyée !', 'Le staff va examiner et valider votre mission.');
            router.replace('/(tabs)/missions');
        } catch (error: any) {
            console.error("Failed to request validation:", error.response?.data || error.message);
            Alert.alert('Erreur', 'Impossible d\'envoyer la demande de validation.');
        } finally {
            setIsStarting(false);
        }
    };

    const isLoading = missionLoading || progressLoading;
    const progress: MissionProgress | null = (progressData?.data || progressData || []).find((p: any) => p.mission?.documentId === missionId && p.user?.id === user?.id) || null;

    if (isLoading) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: themeColors.background }]}>
                <ActivityIndicator size="large" color={themeColors.brandRed} />
            </View>
        );
    }

    if (!mission) {
        return (
            <View style={[styles.centerContainer, { backgroundColor: themeColors.background }]}>
                <ThemedText>Mission non trouvée</ThemedText>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ThemedText style={{ color: themeColors.brandGold }}>Retour</ThemedText>
                </TouchableOpacity>
            </View>
        );
    }

    const steps = mission.steps?.sort((a, b) => a.step_number - b.step_number) || [];
    const isCompleted = progress?.state === 'completed';
    const isPending = progress?.state === 'pending_admin';
    const isInProgress = progress?.state === 'in_progress';

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backIcon}>
                        <Ionicons name="arrow-back" size={24} color={themeColors.text} />
                    </TouchableOpacity>
                    <ThemedText type="title" style={styles.title}>{mission.title}</ThemedText>
                    <View style={styles.badgeRow}>
                        <View style={[styles.typeBadge, { backgroundColor: themeColors.brandBlue }]}>
                            <ThemedText style={styles.badgeText}>{mission.type === 'daily_scan' ? 'Scan Quotidien' : 'Multi-étapes'}</ThemedText>
                        </View>
                        <View style={styles.pointsBadge}>
                            <ThemedText style={styles.pointsText}>+{mission.reward_points} pts</ThemedText>
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <ThemedText style={styles.description}>{mission.description}</ThemedText>
                </View>

                <View style={styles.section}>
                    <ThemedText style={styles.sectionTitle}>ÉTAPES À RÉALISER</ThemedText>
                    {steps.length === 0 ? (
                        <View style={styles.stepItem}>
                            <View style={[styles.stepNumber, { backgroundColor: isCompleted ? '#4CD964' : themeColors.brandGold }]}>
                                <Ionicons name={isCompleted ? "checkmark" : "qr-code"} size={16} color="#FFF" />
                            </View>
                            <ThemedText style={styles.stepText}>
                                {mission.type === 'daily_scan' ? "Scanner le QR Code à l'accueil" : "Action à valider par le staff"}
                            </ThemedText>
                        </View>
                    ) : (
                        steps.map((step, index) => (
                            <View key={step.id} style={styles.stepItem}>
                                <View style={[styles.stepNumber, { backgroundColor: isCompleted ? '#4CD964' : themeColors.brandGold }]}>
                                    <ThemedText style={styles.stepNumberText}>{index + 1}</ThemedText>
                                </View>
                                <ThemedText style={styles.stepText}>{step.description}</ThemedText>
                            </View>
                        ))
                    )}
                </View>

                <View style={styles.statusSection}>
                    <ThemedText style={styles.sectionTitle}>STATUT</ThemedText>
                    <View style={[styles.statusCard, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                        {isCompleted ? (
                            <>
                                <Ionicons name="checkmark-circle" size={48} color="#4CD964" />
                                <ThemedText style={styles.statusTitle}>Mission Terminée !</ThemedText>
                                <ThemedText style={styles.statusDesc}>Bravo, vous avez remporté les points.</ThemedText>
                            </>
                        ) : isPending ? (
                            <>
                                <Ionicons name="time" size={48} color={themeColors.brandGold} />
                                <ThemedText style={styles.statusTitle}>En attente de validation</ThemedText>
                                <ThemedText style={styles.statusDesc}>Le staff doit valider votre mission.</ThemedText>
                            </>
                        ) : isInProgress ? (
                            <>
                                <Ionicons name="flash" size={48} color={themeColors.brandRed} />
                                <ThemedText style={styles.statusTitle}>Mission en cours</ThemedText>
                                <ThemedText style={styles.statusDesc}>Continuez vos efforts pour valider les étapes.</ThemedText>
                            </>
                        ) : (
                            <>
                                <Ionicons name="lock-open" size={48} color={themeColors.text} style={{ opacity: 0.5 }} />
                                <ThemedText style={styles.statusTitle}>Disponible</ThemedText>
                                <ThemedText style={styles.statusDesc}>Participez à cette mission dès maintenant.</ThemedText>
                            </>
                        )}
                    </View>

                    {!progress && (
                        <TouchableOpacity
                            style={[styles.startButton, isStarting && styles.disabledButton]}
                            onPress={handleStartMission}
                            disabled={isStarting}
                        >
                            <ThemedText style={styles.startButtonText}>
                                {isStarting ? 'DÉMARRAGE...' : 'PARTICIPER À LA MISSION'}
                            </ThemedText>
                        </TouchableOpacity>
                    )}

                    {isInProgress && mission.type === 'multi_step' && (
                        <TouchableOpacity
                            style={[styles.startButton, isStarting && styles.disabledButton, { backgroundColor: themeColors.brandGold }]}
                            onPress={handleRequestValidation}
                            disabled={isStarting}
                        >
                            <ThemedText style={[styles.startButtonText, { color: '#FFF' }]}>
                                {isStarting ? 'ENVOI...' : 'DEMANDER LA VALIDATION'}
                            </ThemedText>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        padding: 20,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        marginBottom: 25,
    },
    backIcon: {
        marginBottom: 15,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    badgeRow: {
        flexDirection: 'row',
        gap: 10,
    },
    typeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    badgeText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    pointsBadge: {
        backgroundColor: 'rgba(225, 172, 69, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    pointsText: {
        color: '#E1AC45',
        fontWeight: 'bold',
        fontSize: 12,
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        opacity: 0.5,
        marginBottom: 15,
        letterSpacing: 1,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
        opacity: 0.8,
    },
    stepItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: 15,
        borderRadius: 12,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    stepNumberText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    stepText: {
        fontSize: 15,
        flex: 1,
    },
    statusSection: {
        marginTop: 10,
    },
    statusCard: {
        alignItems: 'center',
        padding: 30,
        borderRadius: 20,
    },
    statusTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 15,
    },
    statusDesc: {
        fontSize: 14,
        opacity: 0.6,
        marginTop: 5,
        textAlign: 'center',
    },
    backButton: {
        marginTop: 20,
        padding: 10,
    },
    startButton: {
        backgroundColor: '#E1AC45',
        padding: 20,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 20,
    },
    startButtonText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 16,
    },
    disabledButton: {
        opacity: 0.5,
    }
});
