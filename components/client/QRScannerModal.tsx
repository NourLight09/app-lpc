import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

interface QRScannerModalProps {
    isVisible: boolean;
    onClose: () => void;
    onScanned: (data: string) => void;
}

export function QRScannerModal({ isVisible, onClose, onScanned }: QRScannerModalProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const colorScheme = useColorScheme() ?? 'light';
    const themeColors = Colors[colorScheme];

    useEffect(() => {
        if (isVisible) {
            setScanned(false);
            if (!permission?.granted) {
                requestPermission();
            }
        }
    }, [isVisible]);

    if (!permission) {
        return null;
    }

    const handleBarCodeScanned = ({ data }: { data: string }) => {
        if (!scanned) {
            setScanned(true);
            onScanned(data);
        }
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={false}>
            <View style={styles.container}>
                {!permission.granted ? (
                    <View style={styles.permissionContainer}>
                        <Text style={styles.message}>Nous avons besoin de votre permission pour utiliser la caméra</Text>
                        <Pressable
                            style={[styles.button, { backgroundColor: themeColors.brandRed }]}
                            onPress={requestPermission}
                        >
                            <Text style={styles.buttonText}>Accorder la permission</Text>
                        </Pressable>
                        <Pressable style={styles.closeText} onPress={onClose}>
                            <Text style={{ color: '#FFF' }}>Annuler</Text>
                        </Pressable>
                    </View>
                ) : (
                    <>
                        <CameraView
                            style={StyleSheet.absoluteFillObject}
                            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                            barcodeScannerSettings={{
                                barcodeTypes: ['qr'],
                            }}
                        />

                        <View style={styles.overlay}>
                            <View style={styles.unfocusedContainer} />
                            <View style={styles.middleContainer}>
                                <View style={styles.unfocusedContainer} />
                                <View style={styles.focusedContainer}>
                                    <View style={[styles.corner, styles.topLeft, { borderColor: themeColors.brandGold }]} />
                                    <View style={[styles.corner, styles.topRight, { borderColor: themeColors.brandGold }]} />
                                    <View style={[styles.corner, styles.bottomLeft, { borderColor: themeColors.brandGold }]} />
                                    <View style={[styles.corner, styles.bottomRight, { borderColor: themeColors.brandGold }]} />
                                </View>
                                <View style={styles.unfocusedContainer} />
                            </View>
                            <View style={styles.unfocusedContainer}>
                                <Text style={styles.instructionText}>Scannez le code QR de la salle</Text>
                            </View>
                        </View>

                        <Pressable style={styles.closeButton} onPress={onClose}>
                            <Ionicons name="close-circle" size={50} color="#FFF" />
                        </Pressable>
                    </>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    message: {
        color: '#FFF',
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 20,
    },
    button: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
    },
    buttonText: {
        color: '#FFF',
        fontWeight: 'bold',
    },
    closeText: {
        marginTop: 20,
    },
    overlay: {
        flex: 1,
    },
    unfocusedContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    middleContainer: {
        flexDirection: 'row',
        height: 250,
    },
    focusedContainer: {
        width: 250,
        height: 250,
        position: 'relative',
    },
    instructionText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 20,
    },
    closeButton: {
        position: 'absolute',
        top: 50,
        right: 20,
    },
    corner: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderWidth: 4,
    },
    topLeft: {
        top: 0,
        left: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    topRight: {
        top: 0,
        right: 0,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
        borderRightWidth: 0,
        borderTopWidth: 0,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
        borderLeftWidth: 0,
        borderTopWidth: 0,
    },
});
