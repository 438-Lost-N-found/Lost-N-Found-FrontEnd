import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { loginUser, googleLogin } from '../connection/api';
import { supabase } from '../connection/supabase';
import { colors, spacing } from '../constants/styles';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Platform,
} from 'react-native';

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');

    const router = useRouter();

    useEffect(() => {
        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (event !== 'SIGNED_IN' || !session) {
                    return;
                }

                try {
                    setMessage('Google signing in');

                    await googleLogin(
                        session.access_token,
                        session.refresh_token
                    );

                    setMessage('Google login successful!');
                    router.replace('/homepage');

                } catch (error) {
                    const errorMessage = error instanceof Error
                        ? error.message
                        : 'Something went wrong while completing Google sign-in';

                    setMessage('Google login failed: ' + errorMessage);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    function signUp() {
        router.push('/CreateAccount');
    }

    async function validator() {
        setMessage('');

        if (username.trim() === '' || password.trim() === '') {
            setMessage('Please enter a valid username and password');
            return;
        }

        try {
            setMessage('Logging in...');

            await loginUser(username.trim(), password);

            setMessage('Login successful!');
            router.replace('/homepage');

        } catch (error) {
            const errorMessage = error instanceof Error
                ? error.message
                : 'Something went wrong while logging in';

            setMessage('Login failed: ' + errorMessage);
        }
    }

    async function googleSignIn() {
        setMessage('Signing in with Google...');

        // Use the current website origin for web authentication.
        // Preserve the existing native redirect behavior.
        const redirectUrl =
            Platform.OS === 'web' && typeof window !== 'undefined'
                ? `${window.location.origin}/`
                : 'http://localhost:8081/';

        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectUrl,
                },
            });

            if (error) {
                setMessage('Google sign-in failed: ' + error.message);
            }
        } catch (error) {
            const errorMessage = error instanceof Error
                ? error.message
                : 'Something went wrong while signing in with Google';

            setMessage('Google sign-in failed: ' + errorMessage);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                Lost & Found
            </Text>

            <Text style={styles.subtitle}>
                Sign in to your account
            </Text>

            {message !== '' && (
                <Text style={styles.statusMessage}>
                    {message}
                </Text>
            )}

            <TextInput
                style={styles.input}
                placeholder="Username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
            />

            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={true}
            />

            <TouchableOpacity
                style={styles.loginButton}
                onPress={validator}
            >
                <Text style={styles.loginButtonText}>
                    Log In
                </Text>
            </TouchableOpacity>

            <Text style={styles.orText}>OR</Text>

            <TouchableOpacity
                style={styles.googleButton}
                onPress={googleSignIn}
            >
                <Text style={styles.googleText}>
                    Sign in with Google
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={signUp}
                style={styles.createAccountButton}
            >
                <Text style={styles.createAccountText}>
                    Create an account
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: spacing.lg,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        letterSpacing: -0.8,
        color: colors.text,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: colors.muted,
        marginBottom: spacing.lg,
    },
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 14,
        padding: spacing.md,
        fontSize: 16,
        marginBottom: spacing.sm,
        backgroundColor: colors.surface,
        color: colors.text,
    },
    loginButton: {
        width: '100%',
        backgroundColor: colors.primary,
        padding: spacing.md,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 8,
    },
    loginButtonText: {
        color: colors.surface,
        fontSize: 16,
        fontWeight: '700',
    },
    createAccountButton: {
        marginTop: spacing.md,
        padding: spacing.md,
    },
    createAccountText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '700',
    },
    orText: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: '700',
        letterSpacing: 1.5,
        marginTop: spacing.md,
        marginBottom: spacing.sm,
    },
    googleButton: {
        width: '100%',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 8,
    },
    googleText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '700',
    },
    statusMessage: {
        color: colors.danger,
        marginBottom: spacing.md,
        textAlign: 'center',
    },
});
