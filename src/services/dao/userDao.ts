import { database } from '../database';
import { User } from '../../types';

export class UserDao {
  async createUser(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User> {
    const db = database.getDatabase();
    await db.runAsync(
      'INSERT INTO users (id, name, email, apple_user_id, language_preference, legacy_access, legacy_access_granted_at, linked_subscription_code_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        user.id,
        user.name,
        user.email,
        user.appleUserId || null,
        user.languagePreference || 'en',
        user.legacyAccess ? 1 : 0,
        user.legacyAccessGrantedAt ? user.legacyAccessGrantedAt.toISOString() : null,
        user.linkedSubscriptionCodeId || null
      ]
    );
    
    // Return the created user with timestamps
    const createdUser = await this.getUser(user.id);
    if (!createdUser) {
      throw new Error('Failed to create user');
    }
    return createdUser;
  }

  private mapRowToUser(result: any): User {
    return {
      id: result.id,
      name: result.name,
      email: result.email,
      appleUserId: result.apple_user_id,
      languagePreference: result.language_preference,
      legacyAccess: result.legacy_access === 1,
      legacyAccessGrantedAt: result.legacy_access_granted_at ? new Date(result.legacy_access_granted_at) : undefined,
      linkedSubscriptionCodeId: result.linked_subscription_code_id,
      createdAt: new Date(result.created_at),
      updatedAt: new Date(result.updated_at),
    };
  }

  async getUser(id: string): Promise<User | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );

    if (!result) return null;
    return this.mapRowToUser(result);
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (!result) return null;
    return this.mapRowToUser(result);
  }

  async getUserByAppleUserId(appleUserId: string): Promise<User | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM users WHERE apple_user_id = ?',
      [appleUserId]
    );

    if (!result) return null;
    return this.mapRowToUser(result);
  }

  async updateUser(id: string, updates: Partial<Omit<User, 'id' | 'createdAt' | 'updatedAt'>>): Promise<void> {
    const db = database.getDatabase();
    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }

    if (updates.email !== undefined) {
      fields.push('email = ?');
      values.push(updates.email);
    }

    if (updates.appleUserId !== undefined) {
      fields.push('apple_user_id = ?');
      values.push(updates.appleUserId);
    }

    if (updates.languagePreference !== undefined) {
      fields.push('language_preference = ?');
      values.push(updates.languagePreference);
    }

    if (updates.legacyAccess !== undefined) {
      fields.push('legacy_access = ?');
      values.push(updates.legacyAccess ? 1 : 0);
    }

    if (updates.legacyAccessGrantedAt !== undefined) {
      fields.push('legacy_access_granted_at = ?');
      values.push(updates.legacyAccessGrantedAt ? updates.legacyAccessGrantedAt.toISOString() : null);
    }

    if (updates.linkedSubscriptionCodeId !== undefined) {
      fields.push('linked_subscription_code_id = ?');
      values.push(updates.linkedSubscriptionCodeId);
    }

    if (fields.length === 0) return;

    values.push(id);
    await db.runAsync(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  async updateUserId(oldId: string, newId: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      'UPDATE users SET id = ? WHERE id = ?',
      [newId, oldId]
    );
  }
  
  async deleteUser(id: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync('DELETE FROM users WHERE id = ?', [id]);
  }

  async updateLanguagePreference(userId: string, languagePreference: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      'UPDATE users SET language_preference = ? WHERE id = ?',
      [languagePreference, userId]
    );
  }

  async getAllUsers(): Promise<User[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>('SELECT * FROM users');
    return results.map(result => this.mapRowToUser(result));
  }
}

export const userDao = new UserDao();