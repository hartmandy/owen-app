import { create } from 'zustand';
import { User } from '../types';

interface UserState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  pendingInviteCode: string | null;
  pendingShareWelcomeOwnerName: string | null;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setPendingInviteCode: (code: string | null) => void;
  setPendingShareWelcomeOwnerName: (name: string | null) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  pendingInviteCode: null,
  pendingShareWelcomeOwnerName: null,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setPendingInviteCode: (code) => set({ pendingInviteCode: code }),
  setPendingShareWelcomeOwnerName: (name) =>
    set({ pendingShareWelcomeOwnerName: name }),
  clearUser: () =>
    set({
      user: null,
      error: null,
      pendingInviteCode: null,
      pendingShareWelcomeOwnerName: null,
    }),
}));
