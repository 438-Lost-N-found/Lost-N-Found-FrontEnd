import React, { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
    loginUser,
    googleLogin,
    GithubLogin,
    AccountExists
} from '../connection/api';
import { supabase } from '../connection/supabase';
import { colors, spacing } from '../constants/styles';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Modal,
    Platform
} from 'react-native';

function getOAuthRedirectUrl(): string {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
        return `${window.location.origin}/`;
    }

    return 'http://localhost:8081/';
}

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [githubUsername, setGithubUsername] = useState('');
    const [showProfile, setShowProfile] = useState(false);
    const [oauthProvider, setOauthProvider] = useState('');

    const router = useRouter();

    useEffect(() => {
        const { data: { subscription } } =
            supabase.auth.onAuthStateChange(async (event, session) => {
                console.log('AUTH EVENT:', event);

                if (event !== 'SIGNED_IN' || !session) {
                    return;
                }

                const provider =
                    await AsyncStorage.getItem('oauth_provider');

                if (provider !== 'github' && provider !== 'google') {
                    return;
                }

                try {
                    const user = await AccountExists(
                        session.access_token
                    );

                    if (user) {
                        setMessage('Login successful!');
                        await AsyncStorage.removeItem('oauth_provider');
                        router.replace('/homepage');
                    } else {
                        setOauthProvider(provider);
                        setGithubUsername('');
                        setShowProfile(true);
                        setMessage('');
                    }
                } catch (error) {
                    console.log('Profile check error: ', error);
                    setMessage('Error checking account existence');
                }
            });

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
            console.log('Login error:', error);

            const errorMessage = error instanceof Error
                ? error.message
                : 'Something went wrong while logging in';

            setMessage(errorMessage);
        }
    }

    async function googleSignIn() {
        setMessage('Signing in with Google...');

        await AsyncStorage.setItem('oauth_provider', 'google');

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: getOAuthRedirectUrl()
            }
        });

        if (error) {
            console.log('Google sign-in error:', error);
            setMessage('Google sign-in failed: ' + error.message);
        }
    }

    async function githubSignIn() {
        setMessage('Signing in with GitHub...');

        await AsyncStorage.setItem('oauth_provider', 'github');

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'github',
            options: {
                redirectTo: getOAuthRedirectUrl()
            }
        });

        if (error) {
            console.log('GitHub sign-in error:', error);
            setMessage('GitHub sign-in failed: ' + error.message);
        }
    }

    async function submitProfile() {
        if (githubUsername.trim() === '') {
            setMessage('Please enter a username');
            return;
        }

        const { data: { session } } =
            await supabase.auth.getSession();

        if (!session) {
            setMessage('Please sign in again');
            return;
        }

        try {
            setMessage('Creating your profile');

            if (oauthProvider === 'github') {
                await GithubLogin(
                    githubUsername.trim(),
                    session.access_token
                );
            } else if (oauthProvider === 'google') {
                await googleLogin(
                    session.access_token,
                    session.refresh_token
                );
            }

            setShowProfile(false);
            setMessage('Login successful!');
            router.replace('/homepage');
        } catch (error) {
            console.log('OAuth profile error:', error);

            const errorMessage = error instanceof Error
                ? error.message
                : 'Something went wrong creating your profile';

            setMessage(errorMessage);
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
                style={styles.googleButton}
                onPress={githubSignIn}
            >
                <Text style={styles.googleText}>
                    Sign in with GitHub
                </Text>
            </TouchableOpacity>

            <Modal
                visible={showProfile}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowProfile(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>

                        <Text style={styles.modalTitle}>
                            Complete Your Profile
                        </Text>

                        <Text style={styles.modalSubtitle}>
                            Choose a username
                        </Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Choose a username"
                            value={githubUsername}
                            onChangeText={setGithubUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                            maxLength={50}
                        />

                        <TouchableOpacity
                            style={styles.loginButton}
                            onPress={submitProfile}
                        >
                            <Text style={styles.loginButtonText}>
                                Continue
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => setShowProfile(false)}
                        >
                            <Text style={styles.cancelText}>
                                Cancel
                            </Text>
                        </TouchableOpacity>

                    </View>
                </View>
            </Modal>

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
        backgroundColor: colors.background
    },
    title: {
        fontSize: 34,
        fontWeight: '800',
        letterSpacing: -0.8,
        color: colors.text,
        marginBottom: 10
    },
    subtitle: {
        fontSize: 16,
        color: colors.muted,
        marginBottom: spacing.lg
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
        color: colors.text
    },
    loginButton: {
        width: '100%',
        backgroundColor: colors.primary,
        padding: spacing.md,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 8
    },
    loginButtonText: {
        color: colors.surface,
        fontSize: 16,
        fontWeight: '700'
    },
    createAccountButton: {
        marginTop: spacing.md,
        padding: spacing.md
    },
    createAccountText: {
        color: colors.primary,
        fontSize: 14,
        fontWeight: '700'
    },
    orText: {
        fontSize: 12,
        color: colors.muted,
        fontWeight: '700',
        letterSpacing: 1.5,
        marginTop: spacing.md,
        marginBottom: spacing.sm
    },
    googleButton: {
        width: '100%',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.md,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 8
    },
    googleText: {
        color: colors.text,
        fontSize: 16,
        fontWeight: '700'
    },
    statusMessage: {
        color: colors.danger,
        marginBottom: spacing.md,
        textAlign: 'center'
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.lg
    },
    modalContainer: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: colors.surface,
        padding: spacing.lg,
        borderRadius: 18,
        alignItems: 'center'
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: colors.text,
        marginBottom: spacing.sm
    },
    modalSubtitle: {
        fontSize: 14,
        color: colors.muted,
        textAlign: 'center',
        marginBottom: spacing.lg
    },
    cancelButton: {
        marginTop: spacing.sm,
        padding: spacing.sm
    },
    cancelText: {
        color: colors.muted,
        fontSize: 14,
        fontWeight: '600'
    }
});
