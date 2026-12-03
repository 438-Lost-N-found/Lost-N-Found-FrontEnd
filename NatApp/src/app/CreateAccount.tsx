
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { registerUser } from '../connection/api';
import { colors, spacing } from '../constants/styles';


import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert
} from 'react-native';

export default function CreateAccount() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const router = useRouter();

    async function signUpChecker () {
        setMessage('');

        if(username.trim() === '') {
            setMessage("Please enter an username");
            return;
        }
        if(email.trim() === '') {
            setMessage("Please enter an email");
            return;

        }

        if(password.trim() === '') {
            setMessage("Please enter a password");
            return;

        }




        if(confirmPassword .trim() === '') {
            setMessage("Please confirm your password");
            return;

        }

        if (password !== confirmPassword) {
            setMessage("Passwords do not match");
            return;
        }

        if (password.length < 6) {
            setMessage("Password must be at least 6 characters");
            return;
        }


        try {
            await registerUser(username.trim(), email.trim(), password);
            setMessage("Your account has been created");
            router.replace('/');
                

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message :"Something went wrong while creating your account"
            setMessage("Registration failed: " + errorMessage);


        }





    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Lost & Found</Text>

            <Text style={styles.subtitle}>Create your account</Text>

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
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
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

            <TextInput
                style={styles.input}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={true}
            />

            <TouchableOpacity
                style={styles.createButton}
                onPress={signUpChecker} 

            >
                
                <Text style={styles.createButtonText}>
                    Create Account
                </Text>
            </TouchableOpacity>
            <Text style={styles.statusMessage}>
                {message}
            </Text> 
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: spacing.lg, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
    title: { fontSize: 34, fontWeight: '800', letterSpacing: -0.8, color: colors.text, marginBottom: 10 },
    subtitle: { fontSize: 16, color: colors.muted, marginBottom: spacing.lg },
    input: { width: '100%', borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.md, fontSize: 16, marginBottom: spacing.sm, backgroundColor: colors.surface, color: colors.text },
    createButton: { width: '100%', backgroundColor: colors.primary, padding: spacing.md, borderRadius: 14, alignItems: 'center', marginTop: 8 },
    createButtonText: { color: colors.surface, fontSize: 16, fontWeight: '700' },
    statusMessage: { marginTop: spacing.md, color: colors.danger, textAlign: 'center' },
});
