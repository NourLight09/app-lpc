import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';

export default function ProfileScreen() {
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];
    const { logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: themeColors.background }}>
            <ThemedView style={styles.container}>
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Ionicons name="person-circle" size={100} color={themeColors.brandBlue} />
                        <View style={[styles.editBadge, { backgroundColor: themeColors.brandGold }]}>
                            <Ionicons name="camera" size={16} color="#FFF" />
                        </View>
                    </View>
                    <ThemedText style={styles.name}>Nourath</ThemedText>
                    <ThemedText style={styles.status}>Membre Gold depuis 2024</ThemedText>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.section}>
                        <ThemedText style={styles.sectionTitle}>MON COMPTE</ThemedText>
                        <View style={[styles.menuContainer, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                            <MenuItem icon="person-outline" title="Informations personnelles" />
                            <MenuItem icon="notifications-outline" title="Notifications" />
                            <MenuItem icon="shield-checkmark-outline" title="Confidentialité" />
                        </View>
                    </View>

                    <View style={styles.section}>
                        <ThemedText style={styles.sectionTitle}>SUPPORT</ThemedText>
                        <View style={[styles.menuContainer, { backgroundColor: colorScheme === 'dark' ? '#1c1c1e' : '#f2f2f7' }]}>
                            <MenuItem icon="help-circle-outline" title="Aide & FAQ" />
                            <MenuItem icon="chatbubble-outline" title="Contacter le club" />
                        </View>
                    </View>

                    <Pressable style={styles.logoutButton} onPress={handleLogout}>
                        <ThemedText style={styles.logoutText}>Se déconnecter</ThemedText>
                    </Pressable>

                    <View style={styles.logoContainer}>
                        <Image source={require('@/LOGO-LPC-removebg-preview.png')} style={styles.logo} resizeMode="contain" />
                        <ThemedText style={styles.version}>v1.0.0</ThemedText>
                    </View>
                </ScrollView>
            </ThemedView>
        </SafeAreaView>
    );
}

function MenuItem({ icon, title }: { icon: keyof typeof Ionicons.glyphMap, title: string }) {
    return (
        <Pressable style={styles.menuItem}>
            <Ionicons name={icon} size={22} color="#888" style={{ marginRight: 15 }} />
            <ThemedText style={styles.menuTitle}>{title}</ThemedText>
            <Ionicons name="chevron-forward" size={18} color="#888" />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        padding: 30,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 15,
    },
    editBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#FFF',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    status: {
        fontSize: 14,
        opacity: 0.6,
        marginTop: 5,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 0,
    },
    section: {
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        opacity: 0.5,
        marginBottom: 10,
        marginLeft: 5,
        letterSpacing: 1,
    },
    menuContainer: {
        borderRadius: 20,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: 'rgba(0,0,0,0.1)',
    },
    menuTitle: {
        flex: 1,
        fontSize: 16,
    },
    logoutButton: {
        marginTop: 10,
        padding: 18,
        alignItems: 'center',
    },
    logoutText: {
        color: '#BC0A0A',
        fontWeight: 'bold',
        fontSize: 16,
    },
    logoContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 20,
        opacity: 0.3,
    },
    logo: {
        width: 100,
        height: 40,
    },
    version: {
        fontSize: 12,
        marginTop: 5,
    }
});
