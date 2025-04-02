import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  phone_number: string;
  token: string;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (phone_number: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,
      error: null,

      login: async (phone_number: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ phone_number, password }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Invalid credentials');
          }

          const user = { phone_number, token: data.token };
          // Optional: store entire user object if needed
          await AsyncStorage.setItem('authToken', data.token);
          set({ user, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      logout: async () => {
        await AsyncStorage.removeItem('authToken');
        set({ user: null, error: null });
      },
    }),
    {
      name: 'auth-store',
      getStorage: () => AsyncStorage,
    }
  )
);