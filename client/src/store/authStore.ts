import { create } from 'zustand';

interface UserDepartment {
  id: string;
  name: string;
  code: string;
}

interface UserProfile {
  id: string;
  username: string;
  role: 'ADMIN' | 'HOD';
  department: UserDepartment | null;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (token: string, user: UserProfile) => void;
  logout: () => void;
  setMe: (user: UserProfile) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  
  login: (token, user) => set({
    token,
    user,
    isAuthenticated: true
  }),
  
  logout: () => set({
    token: null,
    user: null,
    isAuthenticated: false
  }),
  
  setMe: (user) => set({
    user,
    isAuthenticated: true
  })
}));

export default useAuthStore;
