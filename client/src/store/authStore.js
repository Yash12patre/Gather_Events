import { create } from 'zustand';
import api from '../services/api';
const useAuthStore = create((set) => ({
  organization: null,
  isAuthenticated: false,
  loading: true,
  checkAuth: async () => {
    try {
      const { data } = await api.get('/auth/me');
      set({
        organization: data.organization,
        isAuthenticated: true,
        loading: false,
      });
    } catch {
      set({ organization: null, isAuthenticated: false, loading: false });
    }
  },
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    set({ organization: data.organization, isAuthenticated: true });
    return data;
  },
  signup: async (payload) => {
    const { data } = await api.post('/auth/signup', payload);
    set({ organization: data.organization, isAuthenticated: true });
    return data;
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      set({ organization: null, isAuthenticated: false });
    }
  },
}));
export default useAuthStore;
