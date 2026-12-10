import AsyncStorage from "@react-native-async-storage/async-storage";
import * as StoreReview from "expo-store-review";

class ReviewService {
  private static readonly REMINDERS_COUNT_KEY = "reminders_count_for_review";
  private static readonly RECORDS_COUNT_KEY = "records_count_for_review";
  private static readonly REVIEW_REQUESTED_KEY = "review_requested";
  private static readonly REVIEW_THRESHOLD = 3;

  /**
   * Checks if the app is available for review requests
   */
  private static async isAvailableAsync(): Promise<boolean> {
    try {
      const isAvailable = await StoreReview.isAvailableAsync();
      return isAvailable;
    } catch (error) {
      console.warn("Error checking review availability:", error);
      return false;
    }
  }

  /**
   * Requests a store review if conditions are met
   */
  private static async requestReviewAsync(): Promise<void> {
    try {
      const isAvailable = await this.isAvailableAsync();

      if (!isAvailable) {
        return;
      }

      await StoreReview.requestReview();
      await AsyncStorage.setItem(this.REVIEW_REQUESTED_KEY, "true");
    } catch (error) {
      console.warn("Error requesting store review:", error);
    }
  }

  /**
   * Increments the reminder count and checks if review should be requested
   */
  static async incrementReminderCount(): Promise<void> {
    try {
      const hasRequestedReview = await AsyncStorage.getItem(
        this.REVIEW_REQUESTED_KEY
      );
      if (hasRequestedReview === "true") {
        return; // Already requested review
      }

      const currentCount = await this.getReminderCount();
      const newCount = currentCount + 1;

      await AsyncStorage.setItem(this.REMINDERS_COUNT_KEY, newCount.toString());

      if (newCount >= this.REVIEW_THRESHOLD) {
        await this.requestReviewAsync();
      }
    } catch (error) {
      console.warn("Error incrementing reminder count:", error);
    }
  }

  /**
   * Increments the records count and checks if review should be requested
   */
  static async incrementRecordCount(): Promise<void> {
    try {
      const hasRequestedReview = await AsyncStorage.getItem(
        this.REVIEW_REQUESTED_KEY
      );
      if (hasRequestedReview === "true") {
        return; // Already requested review
      }

      const currentCount = await this.getRecordCount();
      const newCount = currentCount + 1;

      await AsyncStorage.setItem(this.RECORDS_COUNT_KEY, newCount.toString());

      if (newCount >= this.REVIEW_THRESHOLD) {
        await this.requestReviewAsync();
      }
    } catch (error) {
      console.warn("Error incrementing record count:", error);
    }
  }

  /**
   * Gets the current reminder count
   */
  static async getReminderCount(): Promise<number> {
    try {
      const count = await AsyncStorage.getItem(this.REMINDERS_COUNT_KEY);
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.warn("Error getting reminder count:", error);
      return 0;
    }
  }

  /**
   * Gets the current record count
   */
  static async getRecordCount(): Promise<number> {
    try {
      const count = await AsyncStorage.getItem(this.RECORDS_COUNT_KEY);
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.warn("Error getting record count:", error);
      return 0;
    }
  }

  /**
   * Checks if review has already been requested
   */
  static async hasRequestedReview(): Promise<boolean> {
    try {
      const hasRequested = await AsyncStorage.getItem(
        this.REVIEW_REQUESTED_KEY
      );
      return hasRequested === "true";
    } catch (error) {
      console.warn("Error checking review status:", error);
      return false;
    }
  }

  /**
   * Resets all review-related counters (useful for testing)
   */
  static async resetCounters(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        this.REMINDERS_COUNT_KEY,
        this.RECORDS_COUNT_KEY,
        this.REVIEW_REQUESTED_KEY,
      ]);
    } catch (error) {
      console.warn("Error resetting counters:", error);
    }
  }
}

export default ReviewService;
