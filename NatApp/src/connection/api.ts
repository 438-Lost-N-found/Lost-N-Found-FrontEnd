import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

const API_URL =
    process.env.EXPO_PUBLIC_API_URL ||
    'http://localhost:8080';

export async function registerUser(
    username: string,
    email: string,
    password: string
) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username,
            email,
            password
        })
    });

    const responseText = await response.text();

    const data = responseText !== ''
        ? JSON.parse(responseText)
        : null;

    if (!response.ok) {
        throw new Error(
            `Registration failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`
        );
    }

    return data;
}

export async function loginUser(
    username: string,
    password: string
) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username,
            password
        })
    });

    const responseText = await response.text();

    const data = responseText !== ''
        ? JSON.parse(responseText)
        : null;

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error("Invalid username or password.");
        }

        throw new Error("Unable to log in. Please try again");
    }

    if (Platform.OS !== 'web') {
        await SecureStore.setItemAsync(
            'access_token',
            data.access_token
        );

        await SecureStore.setItemAsync(
            'refresh_token',
            data.refresh_token
        );
    } else {
        await AsyncStorage.setItem(
            'access_token',
            data.access_token
        );

        await AsyncStorage.setItem(
            'refresh_token',
            data.refresh_token
        );
    }

    return data;
}

export async function googleLogin(
    accessToken: string,
    refreshToken: string
) {
    const response = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        }
    });

    const responseText = await response.text();

    const data = responseText !== ''
        ? JSON.parse(responseText)
        : null;

    if (!response.ok) {
        throw new Error(
            `Google login failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`
        );
    }

    return data;
}

export async function GithubLogin(
    username: string,
    accessToken: string
) {
    const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
            username
        })
    });

    const responseText = await response.text();

    const data = responseText !== ''
        ? JSON.parse(responseText)
        : null;

    if (!response.ok) {
        throw new Error(
            `Github login failed. Status: ${response.status}. Response: ${responseText || 'No response body'}`
        );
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
        throw new Error(
            `Failed to check OAuth profile: ${response.status}`
        );
    }

    return await response.json();
}

// Supported listing types
export type ListingType = "LOST" | "FOUND";

// Listing response returned by the backend
export interface Listing {
    id: number;
    userId: number;
    title: string;
    description: string;
    category: string | null;
    location: string | null;
    listingType: ListingType;
    status: string;
    createdAt: string | null;
}

// Request body for creating a listing
export interface CreateListingRequest {
    title: string;
    description: string;
    category?: string | null;
    location?: string | null;
    listingType: ListingType;
}

// Photo response returned by the backend
export interface ListingPhoto {
    id: number;
    listingId: number;
    imageUrl: string;
    contentType: string;
    fileSize: number;
    displayOrder: number;
    coverPhoto: boolean;
    createdAt: string | null;
}

// Image selected from the user's device
export interface ListingImageUpload {
    uri: string;
    fileName: string;
    mimeType: string;
    fileSize: number | null;
    file?: File;
}

export const MAX_LISTING_PHOTOS = 5;

export const MAX_LISTING_IMAGE_SIZE =
    5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

// Retrieve the authenticated user's access token
async function getAccessToken(): Promise<string | null> {
    const {
        data: { session }
    } = await supabase.auth.getSession();

    if (session?.access_token) {
        return session.access_token;
    }

    if (Platform.OS !== 'web') {
        return await SecureStore.getItemAsync(
            'access_token'
        );
    }

    return await AsyncStorage.getItem(
        'access_token'
    );
}

// Retrieve all lost and found listings
export async function fetchListings(): Promise<Listing[]> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error(
            "Please Login to view Lost and Found items."
        );
    }

    const response = await fetch(
        `${API_URL}/api/v1/items`,
        {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            }
        }
    );

    if (!response.ok) {
        const errorText = await response.text();

        throw new Error(
            `Unable to load listings. Status: ${response.status}. Response: ${errorText}`
        );
    }

    const result = await response.json();

    if (Array.isArray(result)) {
        return result;
    }

    if (result && Array.isArray(result.value)) {
        return result.value;
    }

    throw new Error("Invalid listing response.");
}

// Create a LOST or FOUND listing
export async function createListing(
    request: CreateListingRequest
): Promise<Listing> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error(
            "Please log in to create a listing."
        );
    }

    const title = request.title.trim();
    const description = request.description.trim();
    const category = request.category?.trim() || null;
    const location = request.location?.trim() || null;

    if (!title) {
        throw new Error("Title is required.");
    }

    if (title.length > 150) {
        throw new Error(
            "Title must be 150 characters or fewer."
        );
    }

    if (!description) {
        throw new Error("Description is required.");
    }

    if (category && category.length > 50) {
        throw new Error(
            "Category must be 50 characters or fewer."
        );
    }

    if (location && location.length > 255) {
        throw new Error(
            "Location must be 255 characters or fewer."
        );
    }

    if (
        request.listingType !== "LOST" &&
        request.listingType !== "FOUND"
    ) {
        throw new Error(
            "Listing type must be LOST or FOUND."
        );
    }

    const response = await fetch(
        `${API_URL}/api/v1/items`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${accessToken}`
            },
            body: JSON.stringify({
                title,
                description,
                category,
                location,
                listingType: request.listingType
            })
        }
    );

    if (!response.ok) {
        if (response.status === 400) {
            throw new Error(
                "Invalid listing information. Please check your entries."
            );
        }

        if (response.status === 401) {
            throw new Error(
                "Your session has expired or is invalid. Please log in again."
            );
        }

        if (response.status === 403) {
            throw new Error(
                "You do not have permission to create a listing."
            );
        }

        throw new Error(
            `Unable to create listing. Status: ${response.status}.`
        );
    }

    const result = await response.json();

    if (
        !result ||
        typeof result.id !== "number" ||
        typeof result.userId !== "number" ||
        typeof result.title !== "string" ||
        typeof result.description !== "string" ||
        result.listingType !== request.listingType
    ) {
        throw new Error(
            "Invalid listing creation response."
        );
    }

    return result as Listing;
}

// Validate a listing ID
function validateListingId(listingId: number): void {
    if (
        !Number.isSafeInteger(listingId) ||
        listingId <= 0
    ) {
        throw new Error("Invalid listing ID.");
    }
}

// Validate the photo response
function isListingPhoto(
    value: unknown,
    listingId: number
): value is ListingPhoto {
    if (!value || typeof value !== "object") {
        return false;
    }

    const photo = value as Partial<ListingPhoto>;

    return (
        typeof photo.id === "number" &&
        photo.listingId === listingId &&
        typeof photo.imageUrl === "string" &&
        photo.imageUrl.startsWith("https://") &&
        typeof photo.contentType === "string" &&
        typeof photo.fileSize === "number" &&
        typeof photo.displayOrder === "number" &&
        typeof photo.coverPhoto === "boolean"
    );
}

// Convert photo-related HTTP errors into readable messages
function photoRequestError(status: number): Error {
    switch (status) {
        case 400:
            return new Error(
                "Invalid image or maximum photo limit reached."
            );

        case 401:
            return new Error(
                "Your session has expired. Please log in again."
            );

        case 403:
            return new Error(
                "You do not have permission to upload photos to this listing."
            );

        case 404:
            return new Error(
                "The listing could not be found."
            );

        case 413:
            return new Error(
                "Each image must be 5 MB or smaller."
            );

        case 415:
            return new Error(
                "Only JPEG, PNG and WebP images are supported."
            );

        case 502:
        case 503:
            return new Error(
                "Image storage is temporarily unavailable. Please try again."
            );

        default:
            return new Error(
                `Photo request failed. Status: ${status}.`
            );
    }
}

// Upload a photo to an existing listing
export async function uploadListingPhoto(
    listingId: number,
    image: ListingImageUpload
): Promise<ListingPhoto> {
    validateListingId(listingId);

    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error(
            "Please log in to upload photos."
        );
    }

    if (!image.uri && !image.file) {
        throw new Error(
            "The selected image could not be read."
        );
    }

    if (!ALLOWED_IMAGE_TYPES.includes(image.mimeType)) {
        throw new Error(
            "Only JPEG, PNG and WebP images are supported."
        );
    }

    if (
        image.fileSize !== null &&
        (
            !Number.isFinite(image.fileSize) ||
            image.fileSize <= 0
        )
    ) {
        throw new Error(
            "The selected image is empty or invalid."
        );
    }

    if (
        image.fileSize !== null &&
        image.fileSize > MAX_LISTING_IMAGE_SIZE
    ) {
        throw new Error(
            "Each image must be 5 MB or smaller."
        );
    }

    const formData = new FormData();

    if (Platform.OS === "web") {
        let imageBlob: Blob;

        if (image.file) {
            imageBlob = image.file;
        } else {
            const imageResponse = await fetch(image.uri);

            if (!imageResponse.ok) {
                throw new Error(
                    "Unable to read the selected image."
                );
            }

            imageBlob = await imageResponse.blob();
        }

        if (imageBlob.size <= 0) {
            throw new Error(
                "The selected image is empty."
            );
        }

        if (imageBlob.size > MAX_LISTING_IMAGE_SIZE) {
            throw new Error(
                "Each image must be 5 MB or smaller."
            );
        }

        if (imageBlob.type !== image.mimeType) {
            imageBlob = new Blob(
                [imageBlob],
                { type: image.mimeType }
            );
        }

        formData.append(
            "file",
            imageBlob,
            image.fileName
        );
    } else {
        // React Native supports multipart files using
        // an object containing uri, name and type.
        const nativeFile = {
            uri: image.uri,
            name: image.fileName,
            type: image.mimeType
        };

        formData.append(
            "file",
            nativeFile as unknown as Blob
        );
    }

    const response = await fetch(
        `${API_URL}/api/v1/items/${listingId}/photos`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${accessToken}`
            },
            body: formData
        }
    );

    // Do not manually set Content-Type.
    // Fetch generates the multipart boundary.

    if (!response.ok) {
        throw photoRequestError(response.status);
    }

    const result = await response.json();

    if (!isListingPhoto(result, listingId)) {
        throw new Error(
            "Invalid photo upload response."
        );
    }

    return result;
}

// Retrieve all photos belonging to a listing
export async function fetchListingPhotos(
    listingId: number
): Promise<ListingPhoto[]> {
    validateListingId(listingId);

    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error(
            "Please log in to view listing photos."
        );
    }

    const response = await fetch(
        `${API_URL}/api/v1/items/${listingId}/photos`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${accessToken}`,
                "Accept": "application/json"
            }
        }
    );

    if (!response.ok) {
        throw photoRequestError(response.status);
    }

    const result = await response.json();

    if (
        !Array.isArray(result) ||
        !result.every(
            (photo) => isListingPhoto(photo, listingId)
        )
    ) {
        throw new Error(
            "Invalid listing photos response."
        );
    }

    return (result as ListingPhoto[]).sort(
        (first, second) =>
            first.displayOrder - second.displayOrder
    );
}