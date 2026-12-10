import { Pet } from "../../types";
import { database } from "../database";

export class PetDao {
  async createPet(pet: Omit<Pet, "createdAt" | "updatedAt">): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      `INSERT INTO pets (
        id, user_id, name, species, custom_species, breed, date_of_birth, gender, weight, weight_unit,
        color, markings, microchip_number, photo_uri, emergency_contact_name,
        emergency_contact_phone, emergency_contact_relation, veterinarian_name,
        veterinarian_phone, veterinarian_address, insurance_name, insurance_number,
        insurance_policy_number, allergies, medications, special_needs, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pet.id,
        pet.userId,
        pet.name,
        pet.species,
        pet.customSpecies || null,
        pet.breed || null,
        pet.dateOfBirth ? pet.dateOfBirth.toISOString() : null,
        pet.gender,
        pet.weight || null,
        pet.weightUnit || "lbs",
        pet.color || null,
        pet.markings || null,
        pet.microchipNumber || null,
        pet.photoUri || null,
        pet.emergencyContactName || null,
        pet.emergencyContactPhone || null,
        pet.emergencyContactRelation || null,
        pet.veterinarianName || null,
        pet.veterinarianPhone || null,
        pet.veterinarianAddress || null,
        pet.insuranceName || null,
        pet.insuranceNumber || null,
        pet.insurancePolicyNumber || null,
        pet.allergies || null,
        pet.medications || null,
        pet.specialNeeds || null,
        pet.notes || null,
      ]
    );
  }

  async getPet(id: string, userId?: string): Promise<Pet | null> {
    const db = database.getDatabase();
    let query = "SELECT * FROM pets WHERE id = ?";
    let params = [id];
    
    // If userId is provided, ensure the pet belongs to that user
    if (userId) {
      query += " AND user_id = ?";
      params.push(userId);
    }
    
    const result = await db.getFirstAsync<any>(query, params);

    if (!result) return null;

    return this.mapToPet(result);
  }
  
  // Safe method that always validates ownership
  async getPetForUser(id: string, userId: string): Promise<Pet | null> {
    return this.getPet(id, userId);
  }
  
  // Validate if a pet belongs to a user
  async validatePetOwnership(petId: string, userId: string): Promise<boolean> {
    const pet = await this.getPet(petId, userId);
    return pet !== null;
  }

  async getPetsByUserId(userId: string): Promise<Pet[]> {
    const db = database.getDatabase();

    // Import here to avoid circular dependency
    const { userDao } = require('./userDao');
    const { subscriptionCodeService } = require('../subscriptionCodeService');

    // Get the current user to check if they're linked to another account
    const user = await userDao.getUser(userId);

    // If user has redeemed a code, also get pets from the account owner
    let ownerUserId: string | null = null;
    if (user?.linkedSubscriptionCodeId) {
      const owner = await subscriptionCodeService.getCodeOwner(userId);
      if (owner) {
        ownerUserId = owner.id;
      }
    }

    // Query pets for both the current user and the owner (if linked)
    let query = "SELECT * FROM pets WHERE user_id = ?";
    const params: string[] = [userId];

    if (ownerUserId) {
      query += " OR user_id = ?";
      params.push(ownerUserId);
    }

    query += " ORDER BY created_at DESC";

    const results = await db.getAllAsync<any>(query, params);

    return results.map(this.mapToPet);
  }

  async updatePet(
    id: string,
    updates: Partial<Omit<Pet, "id" | "userId" | "createdAt" | "updatedAt">>
  ): Promise<void> {
    const db = database.getDatabase();
    const fields = [];
    const values = [];

    if (updates.name !== undefined) {
      fields.push("name = ?");
      values.push(updates.name);
    }

    if (updates.species !== undefined) {
      fields.push("species = ?");
      values.push(updates.species);
    }

    if (updates.customSpecies !== undefined) {
      fields.push("custom_species = ?");
      values.push(updates.customSpecies || null);
    }

    if (updates.breed !== undefined) {
      fields.push("breed = ?");
      values.push(updates.breed || null);
    }

    if (updates.dateOfBirth !== undefined) {
      fields.push("date_of_birth = ?");
      values.push(
        updates.dateOfBirth ? updates.dateOfBirth.toISOString() : null
      );
    }

    if (updates.gender !== undefined) {
      fields.push("gender = ?");
      values.push(updates.gender);
    }

    if (updates.weight !== undefined) {
      fields.push("weight = ?");
      values.push(updates.weight);
    }

    if (updates.weightUnit !== undefined) {
      fields.push("weight_unit = ?");
      values.push(updates.weightUnit);
    }

    if (updates.color !== undefined) {
      fields.push("color = ?");
      values.push(updates.color || null);
    }

    if (updates.markings !== undefined) {
      fields.push("markings = ?");
      values.push(updates.markings || null);
    }

    if (updates.microchipNumber !== undefined) {
      fields.push("microchip_number = ?");
      values.push(updates.microchipNumber || null);
    }

    if (updates.photoUri !== undefined) {
      fields.push("photo_uri = ?");
      values.push(updates.photoUri);
    }

    if (updates.emergencyContactName !== undefined) {
      fields.push("emergency_contact_name = ?");
      values.push(updates.emergencyContactName || null);
    }

    if (updates.emergencyContactPhone !== undefined) {
      fields.push("emergency_contact_phone = ?");
      values.push(updates.emergencyContactPhone || null);
    }

    if (updates.emergencyContactRelation !== undefined) {
      fields.push("emergency_contact_relation = ?");
      values.push(updates.emergencyContactRelation || null);
    }

    if (updates.veterinarianName !== undefined) {
      fields.push("veterinarian_name = ?");
      values.push(updates.veterinarianName || null);
    }

    if (updates.veterinarianPhone !== undefined) {
      fields.push("veterinarian_phone = ?");
      values.push(updates.veterinarianPhone || null);
    }

    if (updates.veterinarianAddress !== undefined) {
      fields.push("veterinarian_address = ?");
      values.push(updates.veterinarianAddress || null);
    }

    if (updates.insuranceName !== undefined) {
      fields.push("insurance_name = ?");
      values.push(updates.insuranceName || null);
    }

    if (updates.insuranceNumber !== undefined) {
      fields.push("insurance_number = ?");
      values.push(updates.insuranceNumber || null);
    }

    if (updates.insurancePolicyNumber !== undefined) {
      fields.push("insurance_policy_number = ?");
      values.push(updates.insurancePolicyNumber || null);
    }

    if (updates.allergies !== undefined) {
      fields.push("allergies = ?");
      values.push(updates.allergies || null);
    }

    if (updates.medications !== undefined) {
      fields.push("medications = ?");
      values.push(updates.medications || null);
    }

    if (updates.specialNeeds !== undefined) {
      fields.push("special_needs = ?");
      values.push(updates.specialNeeds || null);
    }

    if (updates.notes !== undefined) {
      fields.push("notes = ?");
      values.push(updates.notes || null);
    }

    if (fields.length === 0) return;

    values.push(id);
    await db.runAsync(
      `UPDATE pets SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  }

  async deletePet(id: string): Promise<void> {
    const db = database.getDatabase();
    
    // Import notification service at the top of the method to avoid circular dependencies
    const { notificationService } = await import("../notifications");
    
    // First, get all reminders that will be affected by this pet deletion
    // 1. Get reminders that only have this pet (these will be deleted)
    const singlePetReminders = await db.getAllAsync<any>(
      "SELECT id, notification_id FROM reminders WHERE pet_id = ?",
      [id]
    );
    
    // 2. Get all reminders that have this pet in pet_ids (multi-pet reminders)
    const multiPetReminders = await db.getAllAsync<any>(
      "SELECT id, pet_ids, notification_id FROM reminders WHERE pet_ids IS NOT NULL AND pet_ids LIKE ?",
      [`%"${id}"%`]
    );
    
    // 3. Cancel notifications for single-pet reminders (these will be deleted)
    for (const reminder of singlePetReminders) {
      if (reminder.notification_id) {
        try {
          await notificationService.cancelNotification(reminder.notification_id);
        } catch (error) {
          console.error('Error canceling notification for reminder:', reminder.id, error);
        }
      }
    }
    
    // 4. Update multi-pet reminders to remove this pet from the pet_ids array
    for (const reminder of multiPetReminders) {
      try {
        const petIds = JSON.parse(reminder.pet_ids || '[]');
        const updatedPetIds = petIds.filter((petId: string) => petId !== id);
        
        if (updatedPetIds.length > 0) {
          // Still has other pets, update the reminder
          await db.runAsync(
            "UPDATE reminders SET pet_ids = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            [JSON.stringify(updatedPetIds), reminder.id]
          );
        } else {
          // No pets left, cancel notification and delete the reminder
          if (reminder.notification_id) {
            try {
              await notificationService.cancelNotification(reminder.notification_id);
            } catch (error) {
              console.error('Error canceling notification for multi-pet reminder:', reminder.id, error);
            }
          }
          await db.runAsync("DELETE FROM reminders WHERE id = ?", [reminder.id]);
        }
      } catch (error) {
        console.error('Error updating reminder pet_ids:', error);
        // If JSON parsing fails, cancel notification and delete the reminder
        if (reminder.notification_id) {
          try {
            await notificationService.cancelNotification(reminder.notification_id);
          } catch (error) {
            console.error('Error canceling notification for corrupted reminder:', reminder.id, error);
          }
        }
        await db.runAsync("DELETE FROM reminders WHERE id = ?", [reminder.id]);
      }
    }
    
    // 5. Now delete the pet - the foreign key cascade will handle single-pet reminders
    await db.runAsync("DELETE FROM pets WHERE id = ?", [id]);
  }

  private mapToPet(row: any): Pet {
    return {
      id: row.id,
      userId: row.user_id,
      name: row.name,
      species: row.species,
      customSpecies: row.custom_species,
      breed: row.breed,
      dateOfBirth: row.date_of_birth ? new Date(row.date_of_birth) : undefined,
      gender: row.gender,
      weight: row.weight,
      weightUnit: row.weight_unit,
      color: row.color,
      markings: row.markings,
      microchipNumber: row.microchip_number,
      photoUri: row.photo_uri,
      emergencyContactName: row.emergency_contact_name,
      emergencyContactPhone: row.emergency_contact_phone,
      emergencyContactRelation: row.emergency_contact_relation,
      veterinarianName: row.veterinarian_name,
      veterinarianPhone: row.veterinarian_phone,
      veterinarianAddress: row.veterinarian_address,
      insuranceName: row.insurance_name,
      insuranceNumber: row.insurance_number,
      insurancePolicyNumber: row.insurance_policy_number,
      allergies: row.allergies,
      medications: row.medications,
      specialNeeds: row.special_needs,
      notes: row.notes,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}

export const petDao = new PetDao();
