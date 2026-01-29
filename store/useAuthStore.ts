import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User) => void;
}

const mockUser: User = {
  id: 'user-1',
  email: 'admin@warehouseflow.com',
  name: 'Ahmed Benali',
  role: 'admin',
  warehouseId: 'wh-001',
  avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  createdAt: new Date('2024-01-15'),
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  
  login: async (email: string, password: string) => {
    set({ isLoading: true });
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (email && password) {
      set({ 
        user: { ...mockUser, email },
        isAuthenticated: true,
        isLoading: false 
      });
      return true;
    }
    
    set({ isLoading: false });
    return false;
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false });
  },
  
  setUser: (user: User) => {
    set({ user, isAuthenticated: true });
  },
}));