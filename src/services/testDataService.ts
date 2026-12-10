import { useUserStore } from "../store/useUserStore";
import { Pet, Reminder } from "../types";
import { dataService } from "./dataService";
import { reminderService } from "./reminderService";

export class TestDataService {
  private static instance: TestDataService;

  private constructor() {}

  static getInstance(): TestDataService {
    if (!TestDataService.instance) {
      TestDataService.instance = new TestDataService();
    }
    return TestDataService.instance;
  }

  async createTestData(): Promise<void> {
    const user = useUserStore.getState().user;
    if (!user?.id) {
      return;
    }

    try {
      // Create test pets
      const pets = await this.createTestPets(user.id);

      // Create test reminders
      const reminders = await this.createTestReminders(pets);
    } catch (error) {
      console.error("Failed to create test data:", error);
      throw error;
    }
  }

  private async createTestPets(userId: string): Promise<Pet[]> {
    const pets: Omit<Pet, "id" | "createdAt" | "updatedAt">[] = [
      {
        userId,
        name: "Luna",
        species: "dog",
        breed: "Golden Retriever",
        dateOfBirth: new Date("2020-03-15"),
        gender: "female",
        weight: 65,
        weightUnit: "lbs",
        color: "Golden",
        markings: "White chest patch",
        microchipNumber: "123456789012345",
        emergencyContactName: "Sarah Johnson",
        emergencyContactPhone: "(555) 123-4567",
        emergencyContactRelation: "Friend",
        veterinarianName: "Dr. Emily Chen",
        veterinarianPhone: "(555) 987-6543",
        veterinarianAddress: "123 Vet Street, Pet City, PC 12345",
        allergies: "Chicken, grass pollen",
        medications: "Apoquel 16mg once daily for allergies",
        specialNeeds: "Requires daily exercise, sensitive to heat",
        notes: "Very friendly with children and other dogs. Loves swimming.",
      },
      {
        userId,
        name: "Milo",
        species: "cat",
        breed: "Maine Coon",
        dateOfBirth: new Date("2019-07-22"),
        gender: "male",
        weight: 15,
        weightUnit: "lbs",
        color: "Brown tabby",
        markings: "White mittens and bib",
        microchipNumber: "987654321098765",
        emergencyContactName: "John Smith",
        emergencyContactPhone: "(555) 234-5678",
        emergencyContactRelation: "Neighbor",
        veterinarianName: "Dr. Michael Rodriguez",
        veterinarianPhone: "(555) 876-5432",
        veterinarianAddress: "456 Animal Ave, Pet Town, PT 54321",
        allergies: "None known",
        medications: "None",
        specialNeeds: "Indoor only, needs regular grooming",
        notes: 'Very vocal cat, loves to "talk". Prefers high perches.',
      },
      {
        userId,
        name: "Charlie",
        species: "dog",
        breed: "Beagle Mix",
        dateOfBirth: new Date("2021-11-08"),
        gender: "male",
        weight: 35,
        weightUnit: "lbs",
        color: "Tricolor",
        markings: "Black saddle, white legs and chest",
        microchipNumber: "456789123456789",
        veterinarianName: "Dr. Lisa Park",
        veterinarianPhone: "(555) 345-6789",
        veterinarianAddress: "789 Pet Care Blvd, Animal City, AC 67890",
        notes: "Rescue dog, very food motivated. Great with training.",
      },
      {
        userId,
        name: "Bella",
        species: "bird",
        breed: "Cockatiel",
        dateOfBirth: new Date("2022-01-12"),
        gender: "female",
        color: "Grey with yellow crest",
        markings: "Orange cheek patches",
        specialNeeds: "Requires daily out-of-cage time, social interaction",
        notes: "Loves to whistle tunes, particularly enjoys classical music.",
      },
    ];

    const createdPets: Pet[] = [];
    for (const petData of pets) {
      const petId =
        Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const pet: Pet = {
        ...petData,
        id: petId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await dataService.createPet(pet);
      createdPets.push(pet);

      // Small delay to ensure unique IDs
      await new Promise((resolve) => setTimeout(resolve, 10));
    }

    return createdPets;
  }

  private async createTestReminders(pets: Pet[]): Promise<Reminder[]> {
    const reminders: Omit<Reminder, "id" | "createdAt" | "updatedAt">[] = [];
    const now = new Date();

    // Luna's reminders
    const luna = pets.find((p) => p.name === "Luna");
    if (luna) {
      reminders.push(
        {
          petId: luna.id,
          type: "vet_appointment",
          title: "Annual Checkup",
          description: "Yearly wellness exam and vaccinations",
          dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "yearly",
        },
        {
          petId: luna.id,
          type: "medication",
          title: "Apoquel Refill",
          description: "Pick up monthly supply of allergy medication",
          dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "monthly",
        },
        {
          petId: luna.id,
          type: "grooming",
          title: "Professional Grooming",
          description: "Full service grooming including nail trim",
          dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "monthly",
        }
      );
    }

    // Milo's reminders
    const milo = pets.find((p) => p.name === "Milo");
    if (milo) {
      reminders.push(
        {
          petId: milo.id,
          type: "vaccination",
          title: "Rabies Vaccination",
          description: "Annual rabies shot due",
          dueDate: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000), // 3 weeks from now
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "yearly",
        },
        {
          petId: milo.id,
          type: "other",
          title: "Dental Cleaning",
          description: "Professional dental cleaning under anesthesia",
          dueDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000), // 6+ weeks from now
          isCompleted: false,
          isRecurring: false,
        }
      );
    }

    // Charlie's reminders
    const charlie = pets.find((p) => p.name === "Charlie");
    if (charlie) {
      reminders.push(
        {
          petId: charlie.id,
          type: "flea_tick",
          title: "Flea & Tick Prevention",
          description: "Monthly flea and tick medication",
          dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "monthly",
        },
        {
          petId: charlie.id,
          type: "vet_appointment",
          title: "Spay/Neuter Consultation",
          description: "Discuss spaying options and schedule procedure",
          dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
          isCompleted: false,
          isRecurring: false,
        }
      );
    }

    // Add some overdue reminders for testing
    const bella = pets.find((p) => p.name === "Bella");
    if (bella) {
      reminders.push(
        {
          petId: bella.id,
          type: "other",
          title: "Wing Clipping",
          description: "Trim flight feathers for safety",
          dueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (overdue)
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "monthly",
        },
        {
          petId: bella.id,
          type: "vet_appointment",
          title: "Wellness Check",
          description: "Annual avian vet examination",
          dueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago (overdue)
          isCompleted: false,
          isRecurring: true,
          recurringInterval: "yearly",
        }
      );
    }

    // Create reminders using the reminder service
    const createdReminders: Reminder[] = [];
    for (const reminderData of reminders) {
      try {
        await reminderService.createReminder(reminderData);

        // Create a full reminder object for return
        const reminder: Reminder = {
          ...reminderData,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        createdReminders.push(reminder);

        // Small delay to ensure unique IDs
        await new Promise((resolve) => setTimeout(resolve, 10));
      } catch (error) {
        console.error(
          `Failed to create reminder ${reminderData.title}:`,
          error
        );
      }
    }

    return createdReminders;
  }

  async clearTestData(): Promise<void> {
    const user = useUserStore.getState().user;
    if (!user?.id) {
      return;
    }

    try {
      // Get all pets for the user
      const pets = await dataService.getPetsByUserId(user.id);

      // Delete all pets (this will cascade delete reminders due to foreign key constraints)
      for (const pet of pets) {
        await dataService.deletePet(pet.id);
      }
    } catch (error) {
      console.error("Failed to clear test data:", error);
      throw error;
    }
  }
}

export const testDataService = TestDataService.getInstance();
