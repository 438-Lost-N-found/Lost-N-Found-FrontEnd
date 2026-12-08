process.env.EXPO_PUBLIC_SUPABASE_URL =
    'https://example.supabase.co';

process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
    'test-publishable-key';

jest.mock(
    '@react-native-async-storage/async-storage',
    () => require(
        '@react-native-async-storage/async-storage/jest/async-storage-mock'
    )
);
