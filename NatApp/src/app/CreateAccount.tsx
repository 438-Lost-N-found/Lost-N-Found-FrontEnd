
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { registerUser } from '../connection/api';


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
            <Text style={{ marginTop: 15, color: 'red' }}>
                {message}
            </Text> 
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF'
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 12
    },

    subtitle: {
        fontSize: 16,
        marginBottom: 32
    },

    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#CCCCCC',
        borderRadius: 6,
        padding: 14,
        fontSize: 16,
        marginBottom: 16
    },

    createButton: {
        width: '100%',
        backgroundColor: '#2196F3',
        padding: 15,
        borderRadius: 6,
        alignItems: 'center',
        marginTop: 8
    },

    createButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold'
    }
});
