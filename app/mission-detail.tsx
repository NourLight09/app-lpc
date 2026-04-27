import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useFetch } from '@/hooks/useFetch';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '@/services/api';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useCallback } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View, ActivityIndicator, TouchableOpacity, Alert, Platform } from 'react-native';

interface MissionStep {
    id: number;
    documentId: string;
    step_number: number;
    description: string;
    title?: string;
}

interface StepValidation {
    id: number;
    documentId: string;
    status: 'pending' | 'approved' | 'rejected';
    step: { documentId: string };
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
    const [selectedStep, setSelectedStep] = useState<MissionStep | null>(null);

    // Récupérer la mission avec ses étapes
    const { data: mission, loading: missionLoading, refetch: refetchMission } = useFetch<Mission>(
        missionId ? `missions/${missionId}?populate=steps` : ''
    );

    // Récupérer la progression de l'utilisateur pour cette mission
    const { data: progressData, loading: progressLoading, refetch: refetchProgress } = useFetch<any>(
        user ? `mission-progresses?filters[user]=${user.id}&populate=*` : ''
    );

    // Récupérer les validations d'étapes
    const { data: validationsData, loading: validationsLoading, refetch: refetchValidations } = useFetch<any>(
        user && missionId ? `step-validations?filters[user][id]=${user.id}&filters[mission][documentId]=${missionId}&populate=step` : ''
    );

    useFocusEffect(
        useCallback(() => {
            refetchMission();
            refetchProgress();
            refetchValidations();
        }, [missionId, refetchMission, refetchProgress, refetchValidations])
    );

    const handleStartMission = async () => {
        if (!user || !mission) return;
        setIsStarting(true);
        try {
            console.log('[DEBUG] Starting mission for user:', user.id, 'mission:', mission.id);
            const payload = {
                data: {
                    user: user.id,
                    mission: mission.documentId || mission.id,
                    state: 'in_progress'
                }
            };

            await apiClient.post('/mission-progresses', payload);
            if (Platform.OS === 'web') {
                setTimeout(() => {
                    window.alert('Mission commencée ! Vous participez maintenant à cette mission.');
                    refetchProgress(); // Reload transparently without pushState crashes
                }, 100);
            } else {
                Alert.alert('Mission commencée !', 'Vous participez maintenant à cette mission.', [
                    { text: 'OK', onPress: () => refetchProgress() }
                ]);
            }
        } catch (error: any) {
            console.error("Failed to start mission:", error.response?.data || error.message);
            if (Platform.OS === 'web') {
                setTimeout(() => {
                    window.alert(`Erreur détaillée: ${error.response?.data?.error?.message || 'Impossible de participer'}`);
                }, 100);
            } else {
                Alert.alert('Erreur', 'Impossible de participer à cette mission.');
            }
        } finally {
            setIsStarting(false);
        }
    };

    const handleRequestStepValidation = async (step: MissionStep) => {
        if (!user || !mission) return;
        setIsStarting(true);
        try {
            // Get the step validation progress ID first to check if one already exists
            const payload = {
                data: {
                    mission: mission.documentId || mission.id,
                    step: step.documentId || step.id,
                    status: 'pending'
                }
            };
            
            console.log('[DEBUG] POST to:', '/step-validations', 'Payload:', JSON.stringify(payload));
            console.log('[DEBUG] User ID type:', typeof user.id, 'value:', user.id);
            console.log('[DEBUG] Mission data:', { documentId: mission.documentId, id: mission.id });
            console.log('[DEBUG] Step data:', { documentId: step.documentId, id: step.id });
            
            const response = await apiClient.post('/step-validations', payload);
            console.log('[DEBUG] Step validation response:', response.data);
            
            // Recharger les données localement immédiatement
            await refetchValidations();
            setSelectedStep(null);

            if (Platform.OS === 'web') {
                setTimeout(() => {
                    window.alert('Demande de validation envoyée !');
                }, 100);
            } else {
                Alert.alert('Demande envoyée !', 'Le staff va examiner et valider cette étape.');
            }
        } catch (error: any) {
            console.error("Failed to request step validation:", error.response?.data || error.message);
            console.error("Full error response:", JSON.stringify(error.response?.data, null, 2));
            const errorMsg = error.response?.data?.error?.message || error.response?.data?.message || "Impossible d’envoyer la demande.";
            
            if (Platform.OS === 'web') {
                window.alert(`Erreur: ${errorMsg}`);
            } else {
                Alert.alert('Erreur', errorMsg);
            }
        } finally {
            setIsStarting(false);
        }
    };

    const isLoading = missionLoading || progressLoading || validationsLoading;
    const progress: MissionProgress | null = (progressData?.data || progressData || []).find((p: any) => p.mission?.documentId === missionId) || null;
    const validations: StepValidation[] = Array.isArray(validationsData?.data) ? validationsData.data : (Array.isArray(validationsData) ? validationsData : []);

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

    const allSteps = mission.steps?.sort((a, b) => a.step_number - b.step_number) || [];
    
    // Filter steps to show only those NOT approved
    const pendingOrUnstartedSteps = allSteps.filter(step => {
        const validation = validations.find(v => v.step?.documentId === step.documentId);
        return !validation || validation.status !== 'approved';
    });

    const isCompleted = progress?.state === 'completed';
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
                    {allSteps.length === 0 ? (
                        <View style={styles.stepItem}>
                            <View style={[styles.stepNumber, { backgroundColor: themeColors.brandGold }]}>
                                <Ionicons name="information" size={16} color="#FFF" />
                            </View>
                            <ThemedText style={styles.stepText}>Cette mission n’a pas d’étapes spécifiques.</ThemedText>
                        </View>
                    ) : (
                        allSteps.map((step) => {
                            const validation = validations.find(v => v.step?.documentId === step.documentId);
                            const isApproved = validation?.status === 'approved';
                            const isPending = validation?.status === 'pending';
                            
                            return (
                                <TouchableOpacity 
                                    key={step.id} 
                                    style={[
                                        styles.stepItem, 
                                        isApproved && styles.approvedStep,
                                        isPending && styles.pendingStep,
                                        !isInProgress && styles.disabledStep
                                    ]} 
                                    onPress={() => isInProgress && !isApproved && setSelectedStep(step)}
                                    disabled={!isInProgress || isApproved}
                                >
                                    <View style={[
                                        styles.stepNumber, 
                                        { backgroundColor: isApproved ? '#4CD964' : (isPending ? themeColors.brandGold : themeColors.brandRed) }
                                    ]}>
                                        {isApproved ? (
                                            <Ionicons name="checkmark" size={16} color="#FFF" />
                                        ) : (
                                            <ThemedText style={styles.stepNumberText}>{step.step_number}</ThemedText>
                                        )}
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <ThemedText style={[styles.stepText, isApproved && styles.approvedStepText]}>
                                            {step.title || `Étape ${step.step_number}`}
                                        </ThemedText>
                                        {isPending && <ThemedText style={styles.pendingText}>Validation en attente...</ThemedText>}
                                        {isApproved && <ThemedText style={styles.approvedText}>Validée</ThemedText>}
                                    </View>
                                    {isInProgress && !isApproved && (
                                        <Ionicons name="chevron-forward" size={20} color={themeColors.text} style={{ opacity: 0.3 }} />
                                    )}
                                </TouchableOpacity>
                            );
                        })
                    )}
                </View>

                {/* Step Detail Modal-like view */}
                {selectedStep && (
                    <View style={[styles.stepDetailContainer, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                        <View style={styles.stepDetailHeader}>
                            <ThemedText type="defaultSemiBold">Détails de l’étape {selectedStep.step_number}</ThemedText>
                            <TouchableOpacity onPress={() => setSelectedStep(null)}>
                                <Ionicons name="close-circle" size={24} color={themeColors.text} />
                            </TouchableOpacity>
                        </View>
                        <ThemedText style={styles.stepDescription}>{selectedStep.description}</ThemedText>

                        {(() => {
                          const existing = validations.find(v => v.step?.documentId === selectedStep.documentId);
                          const canRequest = !existing || existing.status === 'rejected';
                          return canRequest ? (
                            <TouchableOpacity
                                style={[styles.validateButton, isStarting && styles.disabledButton]}
                                onPress={() => handleRequestStepValidation(selectedStep)}
                                disabled={isStarting}
                            >
                                <ThemedText style={styles.validateButtonText}>
                                    {isStarting ? 'ENVOI...' : 'DEMANDER LA VALIDATION'}
                                </ThemedText>
                            </TouchableOpacity>
                          ) : null;
                        })()}
                    </View>
                )}

                <View style={styles.statusSection}>
                    <ThemedText style={styles.sectionTitle}>STATUT GLOBAL</ThemedText>
                    <View style={[styles.statusCard, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                        {isCompleted ? (
                            <>
                                <Ionicons name="checkmark-circle" size={48} color="#4CD964" />
                                <ThemedText style={styles.statusTitle}>Mission Terminée !</ThemedText>
                                <ThemedText style={styles.statusDesc}>Bravo, vous avez remporté les points.</ThemedText>
                            </>
                        ) : isInProgress ? (
                            <>
                                <Ionicons name="flash" size={48} color={themeColors.brandRed} />
                                <ThemedText style={styles.statusTitle}>Mission en cours</ThemedText>
                                <ThemedText style={styles.statusDesc}>Validez chaque étape pour terminer la mission.</ThemedText>
                            </>
                        ) : (
                            <>
                                <Ionicons name="lock-open" size={48} color={themeColors.text} style={{ opacity: 0.5 }} />
                                <ThemedText style={styles.statusTitle}>Disponible</ThemedText>
                                <ThemedText style={styles.statusDesc}>Participez à cette mission dès maintenant.</ThemedText>
                                
                                <TouchableOpacity
                                    style={[styles.startButton, isStarting && styles.disabledButton, { marginTop: 20, width: '100%' }]}
                                    onPress={handleStartMission}
                                    disabled={isStarting}
                                >
                                    <ThemedText style={styles.startButtonText}>
                                        {isStarting ? 'DÉMARRAGE...' : 'PARTICIPER À LA MISSION'}
                                    </ThemedText>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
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
    pendingStep: {
        opacity: 0.7,
        borderWidth: 1,
        borderColor: '#E1AC45',
    },
    approvedStep: {
        opacity: 0.8,
        backgroundColor: 'rgba(76, 217, 100, 0.1)',
        borderWidth: 1,
        borderColor: '#4CD964',
    },
    disabledStep: {
        opacity: 0.5,
    },
    approvedStepText: {
        color: '#4CD964',
        fontWeight: 'bold',
    },
    approvedText: {
        fontSize: 12,
        color: '#4CD964',
        marginTop: 2,
        fontWeight: 'bold',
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
    pendingText: {
        fontSize: 12,
        color: '#E1AC45',
        marginTop: 2,
    },
    stepDetailContainer: {
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    stepDetailHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    stepDescription: {
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 20,
        opacity: 0.9,
    },
    validateButton: {
        backgroundColor: '#E1AC45',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    validateButtonText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 16,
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
