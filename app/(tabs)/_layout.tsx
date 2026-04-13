import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { QRScannerModal } from '@/components/client/QRScannerModal';
import { HapticTab } from '@/components/haptic-tab';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import apiClient from '@/services/api';

const LAST_SCAN_KEY = '@last_qr_scan_date';

export default function TabLayout() {
  const { refreshUser } = useAuth();
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme ?? 'light'];
  const [isScannerVisible, setScannerVisible] = useState(false);

  const handleQRScanned = async (data: string) => {
    setScannerVisible(false);
    
    // Check if it's a valid Power Club QR Code (e.g. "POWERCLUB_ENTREE_2026")
    if (!data.startsWith('POWERCLUB_')) {
      Alert.alert("Code invalide", "Ce QR Code n'est pas reconnu par le Power Club.");
      return;
    }

    const today = new Date().toDateString();
    try {
      const lastScanDate = await AsyncStorage.getItem(LAST_SCAN_KEY);
      if (lastScanDate === today) {
        Alert.alert("Déjà scanné", "Vous avez déjà validé votre présence aujourd'hui.");
        return;
      }

      // 1. Fetch the mission corresponding to this QR code
      const missionsRes = await apiClient.get(`missions?filters[qr_code_value][$eq]=${data}`);
      const mission = missionsRes.data.data?.[0] || missionsRes.data?.[0];

      if (!mission) {
        Alert.alert("Mission non trouvée", "Ce QR Code ne correspond à aucune mission active.");
        return;
      }

      // 2. Create mission progress (Daily Scan is instantly completed)
      await apiClient.post('/mission-progresses', {
        data: {
          user: user?.id,
          mission: mission.id,
          state: 'completed',
          completed_at: new Date().toISOString()
        }
      });
      
      await AsyncStorage.setItem(LAST_SCAN_KEY, today);
      await refreshUser(); // Update points in the UI

      Alert.alert(
        "Check-in réussi !",
        `Félicitations ! Mission "${mission.title}" terminée. +${mission.reward_points} points !`,
        [{ text: "SUPER" }]
      );
    } catch (e: any) {
      console.error('Check-in error:', e.response?.data || e.message);
      Alert.alert("Erreur", "Impossible de valider votre passage. Vérifiez votre connexion.");
    }
  };

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: themeColors.brandGold,
          tabBarInactiveTintColor: 'rgba(255,255,255,0.5)',
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            position: 'absolute',
            bottom: 25,
            left: 20,
            right: 20,
            height: 70,
            borderRadius: 35,
            backgroundColor: themeColors.brandBlue,
            borderTopWidth: 0,
            paddingBottom: 0, // Reset padding for pill style
            elevation: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.3,
            shadowRadius: 15,
          },
          tabBarLabelStyle: {
            display: 'none', // Image shows minimal labels, let's go for an icon-only clean look
          }
        }}>
        <Tabs.Screen
          name="index"
          options={{
            tabBarIcon: ({ color }) => <Ionicons size={24} name="home-outline" color={color} />,
          }}
        />
        <Tabs.Screen
          name="missions"
          options={{
            tabBarIcon: ({ color }) => <Ionicons size={24} name="trophy-outline" color={color} />,
          }}
        />

        {/* Central QR Button */}
        <Tabs.Screen
          name="scan_placeholder"
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              setScannerVisible(true);
            },
          }}
          options={{
            tabBarIcon: () => (
              <View style={[styles.qrButton, { backgroundColor: themeColors.brandRed }]}>
                <Ionicons name="scan" size={32} color="#FFF" />
              </View>
            ),
          }}
        />

        <Tabs.Screen
          name="stats"
          options={{
            tabBarIcon: ({ color }) => <Ionicons size={24} name="bar-chart-outline" color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ color }) => <Ionicons size={24} name="person-outline" color={color} />,
          }}
        />

        <Tabs.Screen name="explore" options={{ href: null }} />
      </Tabs>

      <QRScannerModal
        isVisible={isScannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={handleQRScanned}
      />
    </>
  );
}

const styles = StyleSheet.create({
  qrButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 50, // Floating higher
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    borderWidth: 6,
    borderColor: '#2F414C', // Match tab bar background for seamless join
  }
});
