import * as FileSystem from "expo-file-system";
import { dataService } from "./dataService";

class MigrationService {
  async migrateLocalFilesToFirebase(userId: string): Promise<void> {
    try {
      // Get all pets for the user
      const pets = await dataService.getPetsByUserId(userId);

      // Migrate pet photos
      for (const pet of pets) {
        if (pet.photoUri && !pet.photoUri.startsWith("https://")) {
          try {
            // Check if local file exists
            const fileInfo = await FileSystem.getInfoAsync(pet.photoUri);
            if (!fileInfo.exists) {
              continue;
            }

            // Upload to Firebase Storage
            const fileName = `pet_${pet.id}_${Date.now()}.jpg`;
            const uploadResult = await dataService.uploadFile(
              "pets",
              fileName,
              pet.photoUri
            );

            // Update pet record with Firebase URL
            await dataService.updatePet(pet.id, { photoUri: uploadResult.url });

            // Optionally delete local file to save space
            // await FileSystem.deleteAsync(pet.photoUri, { idempotent: true });
          } catch (error) {
            console.error(
              `Failed to migrate photo for pet ${pet.name}:`,
              error
            );
          }
        }
      }

      // Migrate vet records for all pets
      const allVetRecords = [];
      for (const pet of pets) {
        const petRecords = await dataService.getVetRecordsByPetId(pet.id);
        allVetRecords.push(...petRecords);
      }

      for (const record of allVetRecords) {
        if (record.filePath && !record.filePath.startsWith("https://")) {
          try {
            // Check if local file exists
            const fileInfo = await FileSystem.getInfoAsync(record.filePath);
            if (!fileInfo.exists) {
              continue;
            }

            // Upload to Firebase Storage
            const category = record.fileType?.startsWith("image/")
              ? "vet-images"
              : "vet-documents";
            const uploadResult = await dataService.uploadFile(
              category,
              record.fileName || "document",
              record.filePath
            );

            // Update vet record with Firebase URL
            await dataService.updateVetRecord(record.id, {
              filePath: uploadResult.url,
            });

            // Optionally delete local file
            // await FileSystem.deleteAsync(record.filePath, { idempotent: true });
          } catch (error) {
            console.error(
              `Failed to migrate vet record ${record.fileName}:`,
              error
            );
          }
        }
      }
    } catch (error) {
      console.error("Migration failed:", error);
      throw error;
    }
  }

  async checkMigrationStatus(userId: string): Promise<{
    totalFiles: number;
    migratedFiles: number;
    pendingFiles: number;
  }> {
    const pets = await dataService.getPetsByUserId(userId);
    const allVetRecords = [];
    for (const pet of pets) {
      const petRecords = await dataService.getVetRecordsByPetId(pet.id);
      allVetRecords.push(...petRecords);
    }
    const vetRecords = allVetRecords;

    let totalFiles = 0;
    let migratedFiles = 0;

    // Check pet photos
    pets.forEach((pet) => {
      if (pet.photoUri) {
        totalFiles++;
        if (pet.photoUri.startsWith("https://")) {
          migratedFiles++;
        }
      }
    });

    // Check vet records
    vetRecords.forEach((record: any) => {
      if (record.filePath) {
        totalFiles++;
        if (record.filePath.startsWith("https://")) {
          migratedFiles++;
        }
      }
    });

    return {
      totalFiles,
      migratedFiles,
      pendingFiles: totalFiles - migratedFiles,
    };
  }
}

export const migrationService = new MigrationService();
