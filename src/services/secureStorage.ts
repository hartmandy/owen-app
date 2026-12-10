import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_ID_KEY = 'user_id';

export class SecureStorageService {
  private static instance: SecureStorageService;

  private constructor() {}

  static getInstance(): SecureStorageService {
    if (!SecureStorageService.instance) {
      SecureStorageService.instance = new SecureStorageService();
    }
    return SecureStorageService.instance;
  }

  private async secureSet(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  }

  private async secureGet(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(key);
    } else {
      return await SecureStore.getItemAsync(key);
    }
  }

  private async secureDelete(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  }

  async saveAuthToken(token: string): Promise<void> {
    await this.secureSet(TOKEN_KEY, token);
  }

  async getAuthToken(): Promise<string | null> {
    return await this.secureGet(TOKEN_KEY);
  }

  async removeAuthToken(): Promise<void> {
    await this.secureDelete(TOKEN_KEY);
  }

  async saveRefreshToken(token: string): Promise<void> {
    await this.secureSet(REFRESH_TOKEN_KEY, token);
  }

  async getRefreshToken(): Promise<string | null> {
    return await this.secureGet(REFRESH_TOKEN_KEY);
  }

  async saveUserId(userId: string): Promise<void> {
    await this.secureSet(USER_ID_KEY, userId);
  }

  async getUserId(): Promise<string | null> {
    return await this.secureGet(USER_ID_KEY);
  }

  async clearAll(): Promise<void> {
    await Promise.all([
      this.secureDelete(TOKEN_KEY),
      this.secureDelete(REFRESH_TOKEN_KEY),
      this.secureDelete(USER_ID_KEY),
    ]);
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getAuthToken();
    return token !== null;
  }
}

export const secureStorage = SecureStorageService.getInstance();