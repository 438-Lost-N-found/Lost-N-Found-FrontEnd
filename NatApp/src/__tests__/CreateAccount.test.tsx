
import React from 'react';
import {
    render,
    fireEvent,
    waitFor
} from '@testing-library/react-native';
import CreateAccount from '../app/CreateAccount';
import { registerUser } from '../connection/api';

jest.mock('../connection/api', () => ({
    registerUser: jest.fn()
}));

jest.mock('expo-router', () => ({
    useRouter: () => ({
        replace: jest.fn()
    })
}));

describe('Create Account Tests', () => {

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('Rejects an empty username', async () => {
        const { getByPlaceholderText, getByText } = await render(<CreateAccount />);

        await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
        await fireEvent.changeText(getByPlaceholderText('Password'), 'Password123');
        await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'Password123');

        await fireEvent.press(getByText('Create Account'));

        expect(getByText('Please enter an username')).toBeTruthy();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test('Rejects an empty email', async () => {
        const { getByPlaceholderText, getByText } = await render(<CreateAccount />);

        await fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
        await fireEvent.changeText(getByPlaceholderText('Password'), 'Password123');
        await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'Password123');

        await fireEvent.press(getByText('Create Account'));

        expect(getByText('Please enter an email')).toBeTruthy();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test('Rejects an empty password', async () => {
        const { getByPlaceholderText, getByText } = await render(<CreateAccount />);

        await fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
        await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');

        await fireEvent.press(getByText('Create Account'));

        expect(getByText('Please enter a password')).toBeTruthy();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test('Rejects a password shorter than 6 characters', async () => {
        const { getByPlaceholderText, getByText } = await render(<CreateAccount />);

        await fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
        await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
        await fireEvent.changeText(getByPlaceholderText('Password'), '12345');
        await fireEvent.changeText(getByPlaceholderText('Confirm Password'), '12345');

        await fireEvent.press(getByText('Create Account'));

        expect(getByText('Password must be at least 6 characters')).toBeTruthy();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test('Rejects passwords that do not match', async () => {
        const { getByPlaceholderText, getByText } = await render(<CreateAccount />);

        await fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
        await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
        await fireEvent.changeText(getByPlaceholderText('Password'), 'Password123');
        await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'Different123');

        await fireEvent.press(getByText('Create Account'));

        expect(getByText('Passwords do not match')).toBeTruthy();
        expect(registerUser).not.toHaveBeenCalled();
    });

    test('Calls the backend when all fields are valid', async () => {
        (registerUser as jest.Mock).mockResolvedValue({});

        const { getByPlaceholderText, getByText } = await render(<CreateAccount />);

        await fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
        await fireEvent.changeText(getByPlaceholderText('Email'), 'test@example.com');
        await fireEvent.changeText(getByPlaceholderText('Password'), 'Password123');
        await fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'Password123');

        await fireEvent.press(getByText('Create Account'));

        await waitFor(() => {
            expect(registerUser).toHaveBeenCalledWith(
                'testuser',
                'test@example.com',
                'Password123'
            );
        });
    });

});
