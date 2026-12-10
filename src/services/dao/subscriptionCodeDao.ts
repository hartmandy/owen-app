import { database } from '../database';
import { SubscriptionCode } from '../../types';

export class SubscriptionCodeDao {
  private mapRowToSubscriptionCode(result: any): SubscriptionCode {
    return {
      id: result.id,
      code: result.code,
      ownerUserId: result.owner_user_id,
      redeemedByUserId: result.redeemed_by_user_id,
      createdAt: new Date(result.created_at),
      redeemedAt: result.redeemed_at ? new Date(result.redeemed_at) : undefined,
      revokedAt: result.revoked_at ? new Date(result.revoked_at) : undefined,
    };
  }

  async createCode(code: Omit<SubscriptionCode, 'createdAt'>): Promise<SubscriptionCode> {
    const db = database.getDatabase();
    const createdAt = new Date().toISOString();

    await db.runAsync(
      'INSERT INTO subscription_codes (id, code, owner_user_id, redeemed_by_user_id, created_at, redeemed_at, revoked_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [
        code.id,
        code.code,
        code.ownerUserId,
        code.redeemedByUserId || null,
        createdAt,
        code.redeemedAt ? code.redeemedAt.toISOString() : null,
        code.revokedAt ? code.revokedAt.toISOString() : null,
      ]
    );

    const created = await this.getCodeById(code.id);
    if (!created) {
      throw new Error('Failed to create subscription code');
    }
    return created;
  }

  /** Insert or update — used when syncing from Firestore (e.g. after revoke on another device). */
  async upsertCode(
    code: Omit<SubscriptionCode, 'createdAt'> & { createdAt?: Date }
  ): Promise<SubscriptionCode> {
    const existing = await this.getCodeById(code.id);
    if (!existing) {
      const { createdAt: _createdAt, ...codeToInsert } = code;
      return this.createCode(codeToInsert);
    }

    const db = database.getDatabase();
    await db.runAsync(
      `UPDATE subscription_codes
       SET code = ?, owner_user_id = ?, redeemed_by_user_id = ?, redeemed_at = ?, revoked_at = ?
       WHERE id = ?`,
      [
        code.code,
        code.ownerUserId,
        code.redeemedByUserId || null,
        code.redeemedAt ? code.redeemedAt.toISOString() : null,
        code.revokedAt ? code.revokedAt.toISOString() : null,
        code.id,
      ]
    );

    const updated = await this.getCodeById(code.id);
    if (!updated) {
      throw new Error('Failed to upsert subscription code');
    }
    return updated;
  }

  async getCodeById(id: string): Promise<SubscriptionCode | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM subscription_codes WHERE id = ?',
      [id]
    );

    if (!result) return null;
    return this.mapRowToSubscriptionCode(result);
  }

  async getCodeByCode(code: string): Promise<SubscriptionCode | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM subscription_codes WHERE code = ?',
      [code]
    );

    if (!result) return null;
    return this.mapRowToSubscriptionCode(result);
  }

  async getCodeByOwner(ownerUserId: string): Promise<SubscriptionCode | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM subscription_codes WHERE owner_user_id = ? AND revoked_at IS NULL ORDER BY created_at DESC',
      [ownerUserId]
    );

    if (!result) return null;
    return this.mapRowToSubscriptionCode(result);
  }

  async getCodeByRedeemer(redeemedByUserId: string): Promise<SubscriptionCode | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM subscription_codes WHERE redeemed_by_user_id = ? AND revoked_at IS NULL',
      [redeemedByUserId]
    );

    if (!result) return null;
    return this.mapRowToSubscriptionCode(result);
  }

  async redeemCode(codeId: string, redeemedByUserId: string): Promise<void> {
    const db = database.getDatabase();
    const redeemedAt = new Date().toISOString();

    await db.runAsync(
      'UPDATE subscription_codes SET redeemed_by_user_id = ?, redeemed_at = ? WHERE id = ?',
      [redeemedByUserId, redeemedAt, codeId]
    );
  }

  async revokeCode(codeId: string): Promise<void> {
    const db = database.getDatabase();
    const revokedAt = new Date().toISOString();

    await db.runAsync(
      'UPDATE subscription_codes SET revoked_at = ? WHERE id = ?',
      [revokedAt, codeId]
    );
  }

  async deleteCode(id: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync('DELETE FROM subscription_codes WHERE id = ?', [id]);
  }

  async getAllCodes(): Promise<SubscriptionCode[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>('SELECT * FROM subscription_codes ORDER BY created_at DESC');
    return results.map(result => this.mapRowToSubscriptionCode(result));
  }
}

export const subscriptionCodeDao = new SubscriptionCodeDao();
