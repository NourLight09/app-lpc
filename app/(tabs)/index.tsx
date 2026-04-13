import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, View, RefreshControl } from 'react-native';

import { HeaderPersonnel } from '@/components/client/HeaderPersonnel';
import { LoyaltyCard } from '@/components/client/LoyaltyCard';
import { PointsCounter } from '@/components/client/PointsCounter';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { useFetch } from '@/hooks/useFetch';
import { router } from 'expo-router';

const LAST_SCAN_KEY = '@last_qr_scan_date';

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

export default function HomeScreen() {
  const { user, refreshUser } = useAuth();
  const [hasScannedToday, setHasScannedToday] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const colorScheme = useColorScheme() ?? 'light';
  const themeColors = Colors[colorScheme];

  // Fetch real data
  const { data: missionsData, refetch: refetchMissions } = useFetch<Mission[]>('missions?populate=*&sort=createdAt:desc');
  const { data: progressData, refetch: refetchProgress } = useFetch<any>('mission-progresses?populate=*');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refreshUser(),
      refetchMissions(),
      refetchProgress()
    ]);
    setRefreshing(false);
  }, [refreshUser, refetchMissions, refetchProgress]);

  const points = (user as any)?.points || 0;

  useEffect(() => {
    checkScanStatus();
  }, []);

  const checkScanStatus = async () => {
    try {
      const lastScanDate = await AsyncStorage.getItem(LAST_SCAN_KEY);
      if (lastScanDate) {
        const today = new Date().toDateString();
        if (lastScanDate === today) {
          setHasScannedToday(true);
        }
      }
    } catch (e) {
      console.error('Failed to load scan status');
    }
  };

  // Find most relevant mission (e.g., first in-progress or first available)
  const relevantMission = useMemo(() => {
    if (!missionsData) return null;
    const allMissions = missionsData || [];
    const allProgress: MissionProgress[] = (progressData?.data || progressData || []).filter(p => p.user?.id === user?.id);

    // Prioritize in-progress
    const inProgress = allMissions.find(m =>
      allProgress.some(p => p.mission?.documentId === m.documentId && p.state === 'in_progress')
    );
    if (inProgress) return inProgress;

    return null;
  }, [missionsData, progressData, user]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
      <ThemedView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={themeColors.brandRed}
              colors={[themeColors.brandRed]}
            />
          }
        >
          {/* Logo Section */}
          <View style={styles.logoContainer}>
            <Image
              source={require('@/LOGO-LPC-removebg-preview.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* User Section */}
          <HeaderPersonnel />

          {/* Loyalty Section */}
          <LoyaltyCard
            hasScannedToday={hasScannedToday}
            onScanPress={() => { }} // This will be handled by the central tab
          />

          {/* Points Section */}
          <View style={styles.sectionContainer}>
            <PointsCounter currentPoints={points} targetPoints={points >= 1000 ? points + 200 : 1000} />
          </View>

          {/* Missions Preview */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <ThemedText style={styles.sectionTitle}>MISSIONS EN COURS</ThemedText>
              <Pressable onPress={() => router.push('/missions')}>
                <ThemedText style={{ color: themeColors.brandGold, fontWeight: 'bold', fontSize: 12 }}>VOIR TOUT</ThemedText>
              </Pressable>
            </View>

            {relevantMission ? (
              <Pressable
                style={[styles.missionPreview, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}
                onPress={() => router.push({ pathname: '/mission-detail', params: { missionId: relevantMission.documentId } })}
              >
                <View style={[styles.missionIcon, { backgroundColor: themeColors.brandRed }]}>
                  <Ionicons name="flash" size={20} color="#FFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.missionTitle}>{relevantMission.title}</ThemedText>
                  <ThemedText style={styles.missionDesc} numberOfLines={1}>{relevantMission.description}</ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#888" />
              </Pressable>
            ) : (
              <ThemedText style={{ opacity: 0.5, textAlign: 'center' }}>Aucune mission active</ThemedText>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: -10,
  },
  logo: {
    width: 60,
    height: 60,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    opacity: 0.5,
    letterSpacing: 1,
  },
  missionPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 20,
    gap: 15,
  },
  missionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  missionTitle: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  missionDesc: {
    fontSize: 12,
    opacity: 0.7,
  }
});
