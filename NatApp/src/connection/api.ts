import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';


const API_URL = 'http://localhost:8080';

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
export async function googleLogin(accessToken: string, refreshToken: string) {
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
        throw new Error(`Google login failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`);
    }

    if(Platform.OS !== 'web') {
        await SecureStore.setItemAsync('access_token', accessToken);
        await SecureStore.setItemAsync('refresh_token', refreshToken);
    }


    

    return data;
}

// Listing response returned by the backend API
export interface Listing {
    id: number;
    userId: number;
    title: string;
    description: string;
    category: string | null;
    location: string | null;
    listingType: "LOST" | "FOUND";
    status: string;
    createdAt: string | null;
}

// Retrieve all lost and found item listings
export async function fetchListings(): Promise<Listing[]> {
    const response = await fetch(`${API_URL}/api/v1/items`, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
    
        }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Unable to load listings. Status: ${response.status}. Response: ${errorText}`);
    }

    const result  = await response.json();

    if (Array.isArray(result)) {
        return result;
    }

    if (result && Array.isArray(result.value)) {
        return result.value;
    }
    throw new Error("Invalid listing response.");

}


