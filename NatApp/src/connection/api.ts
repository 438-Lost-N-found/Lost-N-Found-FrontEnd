
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';


const API_URL = 'http://192.168.0.87:8080';

export async function registerUser(username: string, email: string, password: string) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            username: username,
            email: email,
            password: password


        })


    });

    const responseText = await response.text();
    let data = null;

    if (responseText !== '') {
        data = JSON.parse(responseText);
    }

    if (!response.ok) {
        throw new Error(
            `Registration failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`
        );
    }

    return data;
}

export async function loginUser(username: string, password: string) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            username: username,
            password: password
        })
    });

    const responseText = await response.text();
    const data = responseText !== '' ? JSON.parse(responseText) : null;

    if (!response.ok) {
        throw new Error(`Login failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`);

    }


    if (Platform.OS !== 'web') {
        await SecureStore.setItemAsync('access_token', data.access_token);
        await SecureStore.setItemAsync('refresh_token', data.refresh_token);

    }
    return data;





}
export async function googleLogin(accessToken: string) {
    const response = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        }
    });

    const responseText = await response.text();
    const data = responseText !== '' ? JSON.parse(responseText) : null;

    if (!response.ok) {
        throw new Error(
            `Google login failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`
        );
    }

    return data;
}