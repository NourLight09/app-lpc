import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Dimensions, Image, Pressable, SafeAreaView, StyleSheet, View } from 'react-native';

const { width } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        title: 'Bienvenue au Power Club',
        description: 'Votre partenaire de performance ultime. Entraînez-vous avec les meilleurs équipements.',
        image: require('@/assets/images/react-logo.png'), // Placeholder
    },
    {
        id: '2',
        title: 'Cumulez des Points',
        description: 'Scannez votre arrivée chaque jour et gagnez des récompenses exclusives.',
        image: require('@/assets/images/react-logo.png'), // Placeholder
    },
    {
        id: '3',
        title: 'Défiez-vous',
        description: 'Participez aux défis de la communauté et suivez votre progression.',
        image: require('@/assets/images/react-logo.png'), // Placeholder
    },
];

export default function OnboardingScreen() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    const handleNext = () => {
        if (currentSlide < SLIDES.length - 1) {
            setCurrentSlide(currentSlide + 1);
        } else {
            router.replace('/login');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: themeColors.brandBlue }]}>
            <View style={styles.header}>
                <Image
                    source={require('@/LOGO-LPC-removebg-preview.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.content}>
                <ThemedText style={styles.title}>{SLIDES[currentSlide].title}</ThemedText>
                <ThemedText style={styles.description}>{SLIDES[currentSlide].description}</ThemedText>
            </View>

            <View style={styles.footer}>
                <View style={styles.indicatorContainer}>
                    {SLIDES.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.indicator,
                                { backgroundColor: index === currentSlide ? themeColors.brandGold : 'rgba(255,255,255,0.3)' }
                            ]}
                        />
                    ))}
                </View>

                <Pressable
                    style={[styles.button, { backgroundColor: themeColors.brandRed }]}
                    onPress={handleNext}
                >
                    <ThemedText style={styles.buttonText}>
                        {currentSlide === SLIDES.length - 1 ? 'COMMENCER' : 'SUIVANT'}
                    </ThemedText>
                </Pressable>
            </View>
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
        width: width * 0.6,
        height: width * 0.6,
    },
    content: {
        flex: 1,
        paddingHorizontal: 40,
        alignItems: 'center',
    },
    title: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 20,
    },
    description: {
        color: '#FFF',
        fontSize: 16,
        textAlign: 'center',
        opacity: 0.8,
        lineHeight: 24,
    },
    footer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    indicatorContainer: {
        flexDirection: 'row',
        marginBottom: 40,
    },
    indicator: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginHorizontal: 5,
    },
    button: {
        width: '100%',
        paddingVertical: 15,
        borderRadius: 30,
        alignItems: 'center',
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
});
