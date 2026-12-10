/**
 * Service to migrate reminders with old pet IDs to new Firestore pet IDs
 */

import { usePetStore } from "../store/usePetStore";
import { useUserStore } from "../store/useUserStore";
import { dataService } from "./dataService";

export class ReminderMigrationService {
  static async migrateReminderPetIds() {
    try {
      const user = useUserStore.getState().user;
      if (!user?.id) {
        return;
      }

      // Get all pets and reminders
      const pets = usePetStore.getState().pets;
      const reminders = await dataService.getRemindersByUserId(user.id);

      if (pets.length === 0) {
        return;
      }

      // For each reminder, check if the petId matches any current pet
      for (const reminder of reminders) {
        const matchingPet = pets.find((p) => p.id === reminder.petId);

        if (!matchingPet && reminder.petId) {
          // Pet ID doesn't match, we need to update it
          // If there's only one pet, use that pet's ID
          if (pets.length === 1) {
            await dataService.updateReminder(reminder.id, {
              petId: pets[0].id,
            });
          } else {
            // Multiple pets - we'd need more complex logic to determine which pet
            console.warn(
              `Reminder "${reminder.title}" has invalid petId ${reminder.petId} and multiple pets exist`
            );
          }
        }
      }
    } catch (error) {
      console.error("Failed to migrate reminder pet IDs:", error);
    }
  }
}

export const reminderMigrationService = new ReminderMigrationService();
