import { create } from "zustand";
import type { AdminUser } from "./types";

interface AuthState {
  user: AdminUser | null;
  setUser: (u: AdminUser | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
