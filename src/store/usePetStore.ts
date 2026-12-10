import { create } from 'zustand';
import { Pet } from '../types';
import { dataService } from '../services/dataService';

interface PetState {
  pets: Pet[];
  selectedPet: Pet | null;
  isLoading: boolean;
  error: string | null;
  setPets: (pets: Pet[]) => void;
  addPet: (pet: Pet) => void;
  updatePet: (id: string, pet: Partial<Pet>) => void;
  deletePet: (id: string) => void;
  setSelectedPet: (pet: Pet | null) => void;
  loadPets: (userId: string) => Promise<void>;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearPets: () => void;
}

export const usePetStore = create<PetState>((set, get) => ({
  pets: [],
  selectedPet: null,
  isLoading: false,
  error: null,
  setPets: (pets) => {
    // Deduplicate pets by ID to prevent React key warnings
    const uniquePets = pets.reduce((acc: Pet[], pet) => {
      if (!acc.find(existingPet => existingPet.id === pet.id)) {
        acc.push(pet);
      }
      return acc;
    }, []);
    set({ pets: uniquePets });
  },
  addPet: (pet) => set((state) => ({ pets: [...state.pets, pet] })),
  updatePet: (id, updatedPet) =>
    set((state) => ({
      pets: state.pets.map((pet) =>
        pet.id === id ? { ...pet, ...updatedPet } : pet
      ),
    })),
  deletePet: (id) =>
    set((state) => ({
      pets: state.pets.filter((pet) => pet.id !== id),
    })),
  setSelectedPet: (pet) => set({ selectedPet: pet }),
  loadPets: async (userId: string) => {
    try {
      set({ isLoading: true, error: null });
      const pets = await dataService.getPetsByUserId(userId);
      get().setPets(pets); // Use setPets to ensure deduplication
      set({ isLoading: false });
    } catch (error) {
      console.error('Failed to load pets:', error);
      set({ error: 'Failed to load pets', isLoading: false });
    }
  },
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearPets: () => set({ pets: [], selectedPet: null, error: null }),
}));