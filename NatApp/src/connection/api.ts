import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';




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
        if(response.status === 401) {
            throw new Error("Invalid username or password.");
        }
        throw new Error("Unable to log in. Please try again")

    }


    if (Platform.OS !== 'web') {
        await SecureStore.setItemAsync('access_token', data.access_token);
        await SecureStore.setItemAsync('refresh_token', data.refresh_token);

    } else {
        await AsyncStorage.setItem('access_token', data.access_token);
        await AsyncStorage.setItem('refresh_token', data.refresh_token);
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
    

    return data;
}


export async function GithubLogin(username: string, accessToken: string) {
    const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({username: username})

    });

    const responseText = await response.text();
    const data = responseText !== '' ? JSON.parse(responseText) : null;

    if (!response.ok) {
        throw new Error(`Github login failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`);
    }

    return data;
}


export async function AccountExists(accessToken: string) {
    const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });

 
    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(`Failed to check OAuth profile: ${response.status}`);
    }

    return await response.json();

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
    const {data: {session}} = await supabase.auth.getSession();
    let accessToken: string | null | undefined = session?.access_token;
    
    if (!accessToken) {
        if (Platform.OS !== 'web') {
            accessToken = await SecureStore.getItemAsync('access_token');
        } else {
            accessToken = await AsyncStorage.getItem('access_token');
        }
    }

    if (!accessToken) {
        throw new Error("Please Login to view Lost and Found items.");
    }

    const response = await fetch(`${API_URL}/api/v1/items`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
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


