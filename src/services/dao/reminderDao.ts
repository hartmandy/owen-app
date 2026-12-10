import { Reminder, ReminderHistory } from "../../types";
import { database } from "../database";

export class ReminderDao {
  async createReminder(
    reminder: Omit<Reminder, "createdAt" | "updatedAt">
  ): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      `INSERT INTO reminders (
        id, pet_id, pet_ids, type, title, description, due_date, reminder_time, is_completed, 
        is_recurring, recurring_interval, custom_interval_days, 
        notification_id, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reminder.id,
        reminder.petId,
        reminder.petIds ? JSON.stringify(reminder.petIds) : null,
        reminder.type,
        reminder.title,
        reminder.description || null,
        reminder.dueDate.toISOString(),
        reminder.reminderTime ? reminder.reminderTime.toISOString() : null,
        reminder.isCompleted ? 1 : 0,
        reminder.isRecurring ? 1 : 0,
        reminder.recurringInterval || null,
        reminder.customIntervalDays || null,
        reminder.notificationId || null,
        reminder.completedAt ? reminder.completedAt.toISOString() : null,
      ]
    );
  }

  async getReminder(id: string, userId?: string): Promise<Reminder | null> {
    const db = database.getDatabase();
    let query = "SELECT r.* FROM reminders r";
    let params = [id];

    if (userId) {
      // Join with pets to ensure the reminder belongs to a pet owned by the user
      query +=
        " INNER JOIN pets p ON r.pet_id = p.id WHERE r.id = ? AND p.user_id = ?";
      params.push(userId);
    } else {
      query += " WHERE r.id = ?";
    }

    const result = await db.getFirstAsync<any>(query, params);

    if (!result) return null;
    return this.mapToReminder(result);
  }

  // Safe method that always validates ownership
  async getReminderForUser(
    id: string,
    userId: string
  ): Promise<Reminder | null> {
    return this.getReminder(id, userId);
  }

  // Validate if a reminder belongs to a user (through pet ownership)
  async validateReminderOwnership(
    reminderId: string,
    userId: string
  ): Promise<boolean> {
    const reminder = await this.getReminder(reminderId, userId);
    return reminder !== null;
  }

  async getRemindersByPetId(petId: string): Promise<Reminder[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>(
      "SELECT * FROM reminders WHERE pet_id = ? OR pet_ids LIKE ? ORDER BY due_date ASC",
      [petId, `%"${petId}"%`]
    );

    return results.map(this.mapToReminder);
  }

  async getUpcomingReminders(
    petId?: string,
    limit?: number
  ): Promise<Reminder[]> {
    const db = database.getDatabase();
    const now = new Date().toISOString();

    let query = `
      SELECT * FROM reminders 
      WHERE is_completed = 0 
      AND due_date >= ?
    `;
    const params = [now];

    if (petId) {
      query += " AND (pet_id = ? OR pet_ids LIKE ?)";
      params.push(petId, `%"${petId}"%`);
    }

    query += " ORDER BY due_date ASC";

    if (limit) {
      query += " LIMIT ?";
      params.push(limit.toString());
    }

    const results = await db.getAllAsync<any>(query, params);
    return results.map(this.mapToReminder);
  }

  async getOverdueReminders(petId?: string): Promise<Reminder[]> {
    const db = database.getDatabase();
    const now = new Date().toISOString();

    let query = `
      SELECT * FROM reminders 
      WHERE is_completed = 0 
      AND due_date < ?
    `;
    const params = [now];

    if (petId) {
      query += " AND (pet_id = ? OR pet_ids LIKE ?)";
      params.push(petId, `%"${petId}"%`);
    }

    query += " ORDER BY due_date DESC";

    const results = await db.getAllAsync<any>(query, params);
    return results.map(this.mapToReminder);
  }

  async updateReminder(
    id: string,
    updates: Partial<Omit<Reminder, "id" | "petId" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    const db = database.getDatabase();
    const fields = [];
    const values = [];

    if (updates.type !== undefined) {
      fields.push("type = ?");
      values.push(updates.type);
    }

    if (updates.title !== undefined) {
      fields.push("title = ?");
      values.push(updates.title);
    }

    if (updates.description !== undefined) {
      fields.push("description = ?");
      values.push(updates.description);
    }

    if (updates.dueDate !== undefined) {
      fields.push("due_date = ?");
      values.push(updates.dueDate.toISOString());
    }

    if (updates.isCompleted !== undefined) {
      fields.push("is_completed = ?");
      values.push(updates.isCompleted ? 1 : 0);
    }

    if (updates.isRecurring !== undefined) {
      fields.push("is_recurring = ?");
      values.push(updates.isRecurring ? 1 : 0);
    }

    if (updates.recurringInterval !== undefined) {
      fields.push("recurring_interval = ?");
      values.push(updates.recurringInterval);
    }

    if (updates.customIntervalDays !== undefined) {
      fields.push("custom_interval_days = ?");
      values.push(updates.customIntervalDays);
    }

    if (updates.notificationId !== undefined) {
      fields.push("notification_id = ?");
      values.push(updates.notificationId);
    }

    if (updates.reminderTime !== undefined) {
      fields.push("reminder_time = ?");
      values.push(
        updates.reminderTime ? updates.reminderTime.toISOString() : null
      );
    }

    if (updates.completedAt !== undefined) {
      fields.push("completed_at = ?");
      values.push(
        updates.completedAt ? updates.completedAt.toISOString() : null
      );
    }

    if (updates.petIds !== undefined) {
      fields.push("pet_ids = ?");
      values.push(updates.petIds ? JSON.stringify(updates.petIds) : null);
    }

    if (fields.length === 0) return;

    values.push(id);
    await db.runAsync(
      `UPDATE reminders SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  }

  async deleteReminder(id: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync("DELETE FROM reminders WHERE id = ?", [id]);
  }

  async createReminderHistory(
    history: Omit<ReminderHistory, "id">
  ): Promise<void> {
    const db = database.getDatabase();
    const id =
      Date.now().toString() + Math.random().toString(36).substring(2, 9);

    await db.runAsync(
      `INSERT INTO reminder_history (id, reminder_id, action, action_date, notes) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        id,
        history.reminderId,
        history.action,
        history.actionDate.toISOString(),
        history.notes || null,
      ]
    );
  }

  async getReminderHistory(reminderId: string): Promise<ReminderHistory[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>(
      "SELECT * FROM reminder_history WHERE reminder_id = ? ORDER BY action_date DESC",
      [reminderId]
    );

    return results.map(this.mapToReminderHistory);
  }

  async getCompletedReminders(
    petId?: string,
    limit?: number
  ): Promise<Reminder[]> {
    const db = database.getDatabase();
    let query = "SELECT * FROM reminders WHERE is_completed = 1";
    const params: any[] = [];

    if (petId) {
      query += " AND (pet_id = ? OR pet_ids LIKE ?)";
      params.push(petId, `%"${petId}"%`);
    }

    query += " ORDER BY completed_at DESC";

    if (limit) {
      query += " LIMIT ?";
      params.push(limit);
    }

    const results = await db.getAllAsync<any>(query, params);
    return results.map(this.mapToReminder);
  }

  private mapToReminder(row: any): Reminder {
    return {
      id: row.id,
      petId: row.pet_id,
      petIds: row.pet_ids ? JSON.parse(row.pet_ids) : undefined,
      type: row.type,
      title: row.title,
      description: row.description,
      dueDate: new Date(row.due_date),
      reminderTime: row.reminder_time ? new Date(row.reminder_time) : undefined,
      isCompleted: row.is_completed === 1,
      isRecurring: row.is_recurring === 1,
      recurringInterval: row.recurring_interval,
      customIntervalDays: row.custom_interval_days,
      notificationId: row.notification_id,
      completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  private mapToReminderHistory(row: any): ReminderHistory {
    return {
      id: row.id,
      reminderId: row.reminder_id,
      action: row.action,
      actionDate: new Date(row.action_date),
      notes: row.notes,
    };
  }

  async getRemindersByPetIds(
    petIds: string[],
    type: "upcoming" | "overdue" | "completed"
  ): Promise<Reminder[]> {
    if (petIds.length === 0) return [];

    const db = database.getDatabase();
    const now = new Date().toISOString();

    // Create placeholders for the IN clause
    const placeholders = petIds.map(() => "?").join(",");

    // Create LIKE conditions for pet_ids JSON array
    const petIdsLikeConditions = petIds
      .map(() => "pet_ids LIKE ?")
      .join(" OR ");
    const petIdsLikeParams = petIds.map((id) => `%"${id}"%`);

    let query = "";
    let params: any[] = [];

    switch (type) {
      case "upcoming":
        query = `
          SELECT * FROM reminders 
          WHERE is_completed = 0 
          AND due_date >= ?
          AND (pet_id IN (${placeholders}) OR ${petIdsLikeConditions})
          ORDER BY due_date ASC
        `;
        params = [now, ...petIds, ...petIdsLikeParams];
        break;

      case "overdue":
        query = `
          SELECT * FROM reminders 
          WHERE is_completed = 0 
          AND due_date < ?
          AND (pet_id IN (${placeholders}) OR ${petIdsLikeConditions})
          ORDER BY due_date ASC
        `;
        params = [now, ...petIds, ...petIdsLikeParams];
        break;

      case "completed":
        query = `
          SELECT * FROM reminders 
          WHERE is_completed = 1
          AND (pet_id IN (${placeholders}) OR ${petIdsLikeConditions})
          ORDER BY completed_at DESC
        `;
        params = [...petIds, ...petIdsLikeParams];
        break;
    }

    const results = await db.getAllAsync<any>(query, params);
    return results.map(this.mapToReminder);
  }
}

export const reminderDao = new ReminderDao();
