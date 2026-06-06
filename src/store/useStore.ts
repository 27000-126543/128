import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '../types';

export const ROLES = {
  RND: '研发人员',
  REGISTRATION: '注册专员',
  CLINICAL: '临床监查员',
  PRODUCTION: '生产主管',
  QUALITY: '质检员',
  QUALITY_HEAD: '质量负责人',
  CHANGE_CONTROL: '变更控制专员',
  MANAGEMENT: '管理层',
} as const;

export type RoleType = typeof ROLES[keyof typeof ROLES];

export const ROLE_PERMISSIONS: Record<RoleType, string[]> = {
  [ROLES.RND]: ['rnd', 'rnd-detail', 'notifications'],
  [ROLES.REGISTRATION]: ['rnd', 'rnd-detail', 'registration', 'notifications'],
  [ROLES.CLINICAL]: ['rnd', 'rnd-detail', 'clinical', 'notifications'],
  [ROLES.PRODUCTION]: ['production', 'production-detail', 'notifications'],
  [ROLES.QUALITY]: ['quality', 'deviation', 'production', 'production-detail', 'notifications'],
  [ROLES.QUALITY_HEAD]: ['quality', 'deviation', 'release', 'production', 'production-detail', 'analytics', 'daily-report', 'notifications'],
  [ROLES.CHANGE_CONTROL]: ['change', 'notifications'],
  [ROLES.MANAGEMENT]: ['dashboard', 'rnd', 'rnd-detail', 'registration', 'clinical', 'production', 'production-detail', 'quality', 'deviation', 'change', 'release', 'analytics', 'daily-report', 'notifications'],
};

interface AuthState {
  currentUser: User | null;
  token: string | null;
  isAuthenticated: boolean;
  
  login: (token: string, user: User) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
}

export const useStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      token: null,
      isAuthenticated: false,

      login: (token, user) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        set({ token, currentUser: user, isAuthenticated: true });
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({ token: null, currentUser: null, isAuthenticated: false });
      },

      hasPermission: (permission) => {
        const { currentUser } = get();
        if (!currentUser) return false;
        const userRole = currentUser.role as RoleType;
        const permissions = ROLE_PERMISSIONS[userRole] || [];
        return permissions.includes(permission);
      },
    }),
    {
      name: 'pharma-qms-auth',
      partialize: (state) => ({
        currentUser: state.currentUser,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export const initializeAuth = () => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      useStore.getState().login(token, user);
    } catch (e) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
};
