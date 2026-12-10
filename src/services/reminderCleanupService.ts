import { dataService } from './dataService';

/**
 * Service for cleaning up old completed reminders
 * Automatically deletes reminders that have been completed for more than 30 days
 */
class ReminderCleanupService {
  private readonly CLEANUP_DAYS = 30; // Delete reminders completed more than 30 days ago
  private cleanupInterval: NodeJS.Timeout | null = null;

  /**
   * Start automatic cleanup that runs daily
   */
  startAutoCleanup(): void {
    if (this.cleanupInterval) {
      return; // Already running
    }

    // Run cleanup immediately on start
    this.cleanupOldReminders().catch(error => {
      console.error('Initial reminder cleanup failed:', error);
    });

    // Then run every 24 hours
    this.cleanupInterval = setInterval(() => {
      this.cleanupOldReminders().catch(error => {
        console.error('Scheduled reminder cleanup failed:', error);
      });
    }, 24 * 60 * 60 * 1000); // 24 hours
  }

  /**
   * Stop automatic cleanup
   */
  stopAutoCleanup(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Delete reminders that have been completed for more than CLEANUP_DAYS days
   * Returns the number of reminders deleted
   */
  async cleanupOldReminders(userId?: string): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - this.CLEANUP_DAYS);

      let remindersToCleanup;

      if (userId) {
        // Clean up for specific user
        const allReminders = await dataService.getRemindersByUserId(userId);
        remindersToCleanup = allReminders.filter(
          r => r.isCompleted && r.completedAt && new Date(r.completedAt) < cutoffDate
        );
      } else {
        // This would require getting all users' reminders
        // For now, we'll only support per-user cleanup
        console.warn('Cleanup without userId not implemented - use cleanupForUser instead');
        return 0;
      }

      // Delete old completed reminders
      let deletedCount = 0;
      for (const reminder of remindersToCleanup) {
        try {
          await dataService.deleteReminder(reminder.id);
          deletedCount++;
        } catch (error) {
          console.error(`Failed to delete reminder ${reminder.id}:`, error);
        }
      }

      if (deletedCount > 0) {
        console.log(`Cleaned up ${deletedCount} old completed reminders`);
      }

      return deletedCount;
    } catch (error) {
      console.error('Error during reminder cleanup:', error);
      throw error;
    }
  }

  /**
   * Clean up old completed reminders for a specific user
   * This should be called when a user logs in or periodically
   */
  async cleanupForUser(userId: string): Promise<number> {
    return await this.cleanupOldReminders(userId);
  }

  /**
   * Get the count of reminders that will be cleaned up for a user
   * Useful for showing users how many old reminders will be deleted
   */
  async getCleanupCount(userId: string): Promise<number> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - this.CLEANUP_DAYS);

      const allReminders = await dataService.getRemindersByUserId(userId);
      const oldCompletedReminders = allReminders.filter(
        r => r.isCompleted && r.completedAt && new Date(r.completedAt) < cutoffDate
      );

      return oldCompletedReminders.length;
    } catch (error) {
      console.error('Error counting reminders to cleanup:', error);
      return 0;
    }
  }
}

export const reminderCleanupService = new ReminderCleanupService();
