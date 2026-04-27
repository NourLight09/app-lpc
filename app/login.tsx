import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Dimensions, Image, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, StyleSheet, TextInput, View, Alert } from 'react-native';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
    const [email, setEmail] = useState('demo-app@powerclub.fr');
    const [password, setPassword] = useState('DemoApp2026!');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        setIsLoading(true);
        try {
            await login(email, password);
            router.replace('/(tabs)');
        } catch (error: any) {
            console.error('Login error:', error);
            Alert.alert(
                'Erreur de connexion',
                error.response?.data?.message?.message || 'Email ou mot de passe incorrect'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: themeColors.brandBlue }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.container}
            >
                <View style={styles.header}>
                    <Image
                        source={require('@/LOGO-LPC-removebg-preview.png')}
                        style={styles.logo}
                        resizeMode="contain"
                    />
                    <ThemedText style={styles.subtitle}>Prêt pour votre séance ?</ThemedText>
                </View>

                <View style={styles.form}>
                    <ThemedText style={styles.helpText}>Identifiants de test préremplis ✓</ThemedText>

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="rgba(255,255,255,0.5)"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={[styles.inputContainer, { flexDirection: 'row', alignItems: 'center' }]}>
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            placeholder="Mot de passe"
                            placeholderTextColor="rgba(255,255,255,0.5)"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={!showPassword}
                        />
                        <Pressable
                            style={styles.togglePasswordBtn}
                            onPress={() => setShowPassword(!showPassword)}
                        >
                            <Ionicons
                                name={showPassword ? 'eye-off' : 'eye'}
                                size={20}
                                color="rgba(255,255,255,0.7)"
                            />
                        </Pressable>
                    </View>

                    <Pressable
                        style={[styles.button, { backgroundColor: themeColors.brandRed, opacity: isLoading ? 0.6 : 1 }]}
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        <ThemedText style={styles.buttonText}>{isLoading ? 'CONNEXION...' : 'SE CONNECTER'}</ThemedText>
                    </Pressable>

                    <Pressable style={styles.forgotPassword}>
                        <ThemedText style={styles.forgotText}>Mot de passe oublié ?</ThemedText>
                    </Pressable>
                </View>

                <View style={styles.footer}>
                    <ThemedText style={styles.footerText}>
                        Pas encore membre ? <ThemedText style={{ color: themeColors.brandGold, fontWeight: 'bold' }}>Rejoignez-nous</ThemedText>
                    </ThemedText>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flex: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logo: {
        width: width * 0.5,
        height: width * 0.5,
    },
    subtitle: {
        color: '#FFF',
        fontSize: 18,
        marginTop: 10,
        opacity: 0.8,
    },
    form: {
        flex: 3,
        paddingHorizontal: 30,
    },
    inputContainer: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 15,
        marginBottom: 15,
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    input: {
        height: 55,
        color: '#FFF',
        fontSize: 16,
    },
    togglePasswordBtn: {
        padding: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    helpText: {
        color: '#E1AC45',
        fontSize: 12,
        marginBottom: 15,
        fontWeight: '600',
        textAlign: 'center',
    },
    button: {
        height: 55,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    buttonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 16,
        letterSpacing: 1,
    },
    forgotPassword: {
        alignItems: 'center',
        marginTop: 20,
    },
    forgotText: {
        color: '#FFF',
        opacity: 0.6,
        fontSize: 14,
    },
    footer: {
        paddingBottom: 20,
        alignItems: 'center',
    },
    footerText: {
        color: '#FFF',
        opacity: 0.8,
        fontSize: 14,
    },
});
