import { create } from 'zustand';
import { authAPI } from '../utils/api';

export const useAuthStore = create((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  serverAwake: false,

  setUser: (user) => set({ user, isAuthenticated: true, serverAwake: true }),
  clearUser: () => set({ user: null, isAuthenticated: false }),
  setLoading: (isLoading) => set({ isLoading }),
  setServerAwake: (serverAwake) => set({ serverAwake }),

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const data = await authAPI.getMe();
      if (data && data.user) {
        set({ user: data.user, isAuthenticated: true, serverAwake: true });
      } else {
        set({ user: null, isAuthenticated: false });
      }
    } catch (error) {
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  }
}));
