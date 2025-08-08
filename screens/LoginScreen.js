import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, Image, Linking } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { signIn } = useAuth();

    const handleLogin = async () => {
        const { error } = await signIn({ email, password });
        if (error) Alert.alert('Login Error', error.message);
    };

    const handleOpenGithub = () => {
        Linking.openURL('https://github.com/TaherFetoui');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Image
                    source={require('../assets/logo.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
                <Text style={styles.title}>Invoice Manager</Text>
                <Text style={styles.slogan}>Your Ultimate Financial Partner</Text>
            </View>
            <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#b2bec3"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#b2bec3"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            <TouchableOpacity style={styles.button} onPress={handleLogin}>
                <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>
            <Text style={styles.footer}>
                Developped by{' '}
                <Text style={styles.link} onPress={handleOpenGithub}>
                    Taher Fetoui
                </Text>{' '}
                All Rights Reserved
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
        backgroundColor: '#181825',
    },
    header: {
        marginBottom: 32,
        alignItems: 'center',
    },
    logo: {
        width: 180,
        height: 180,
        marginBottom: 16,
        borderRadius: 40,
        overflow: 'hidden',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#e0e1dd',
        letterSpacing: 1,
    },
    slogan: {
        fontSize: 16,
        color: '#a5b4fc',
        marginTop: 8,
        fontStyle: 'italic',
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: '#23233a',
        borderWidth: 0,
        borderRadius: 10,
        padding: 16,
        marginBottom: 18,
        fontSize: 16,
        color: '#e0e1dd',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 2,
    },
    button: {
        backgroundColor: '#e74c3c', // Changed to red
        paddingVertical: 16,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: '#e74c3c', // Updated shadow color to match
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.18,
        shadowRadius: 8,
        elevation: 2,
    },

    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
        letterSpacing: 1,
    },
    footer: {
        position: 'absolute',
        bottom: 24,
        left: 0,
        right: 0,
        textAlign: 'center',
        color: '#636e72',
        fontSize: 13,
        opacity: 0.8,
        letterSpacing: 0.5,
    },
    link: {
        color: '#6366f1',
        textDecorationLine: 'underline',
    },
});