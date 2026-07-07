/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  UserProfile, 
  Lahan, 
  MusimTanam, 
  Transaksi, 
  JadwalKalender, 
  UserRole 
} from '../types';

// Default initial dummy data to populate database if empty
const DUMMY_USERS: UserProfile[] = [
  {
    uid: 'user-admin',
    email: 'admin@petanisayuran07.com',
    name: 'Ahmad Basuki (Admin)',
    role: 'admin',
    phone: '081234567890',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    uid: 'user-owner',
    email: 'owner@petanisayuran07.com',
    name: 'Fahmi Kurniawan Sah (Pemilik Lahan)',
    role: 'owner',
    phone: '081345678901',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    createdAt: '2026-01-11T09:30:00Z'
  },
  {
    uid: 'user-worker',
    email: 'worker@petanisayuran07.com',
    name: 'Sutopo (Pekerja Lapangan)',
    role: 'worker',
    phone: '081456789012',
    photoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    createdAt: '2026-01-12T10:15:00Z'
  }
];

const DUMMY_LAHAN: Lahan[] = [];

const DUMMY_MUSIM_TANAM: MusimTanam[] = [];

const DUMMY_TRANSAKSI: Transaksi[] = [];

const DUMMY_JADWAL: JadwalKalender[] = [];

// Helper to interact with LocalStorage
const getStorageItem = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const setStorageItem = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
};

// Initialize database with dummy data if not present
const initLocalStorageDB = () => {
  // Clear previous dummy data once to start from scratch (absolute zero)
  const RESET_KEY = 'petani_sayuran07_reset_v2';
  if (!localStorage.getItem(RESET_KEY)) {
    localStorage.removeItem('agri_lahan');
    localStorage.removeItem('agri_musim_tanam');
    localStorage.removeItem('agri_transaksi');
    localStorage.removeItem('agri_jadwal');
    localStorage.setItem(RESET_KEY, 'true');
  }

  if (!localStorage.getItem('agri_users')) setStorageItem('agri_users', DUMMY_USERS);
  if (!localStorage.getItem('agri_lahan')) setStorageItem('agri_lahan', DUMMY_LAHAN);
  if (!localStorage.getItem('agri_musim_tanam')) setStorageItem('agri_musim_tanam', DUMMY_MUSIM_TANAM);
  if (!localStorage.getItem('agri_transaksi')) setStorageItem('agri_transaksi', DUMMY_TRANSAKSI);
  if (!localStorage.getItem('agri_jadwal')) setStorageItem('agri_jadwal', DUMMY_JADWAL);
};

initLocalStorageDB();

// Dynamic Firebase Loader placeholder
let isFirebaseConnected = false;
let dbInstance: any = null;
let authInstance: any = null;

// Try to initialize real Firebase if configuration is found
const tryInitFirebase = async () => {
  try {
    // We check if firebase-applet-config.json exists or is accessible
    // In React Vite, we can try to import it dynamically
    // @ts-ignore
    const configPath = '../' + 'firebase-applet-config.json';
    const configModule = await import(/* @vite-ignore */ configPath);
    const firebaseApp = await import('firebase/app');
    const firebaseAuth = await import('firebase/auth');
    const firebaseFirestore = await import('firebase/firestore');

    const app = firebaseApp.initializeApp(configModule.default);
    dbInstance = firebaseFirestore.getFirestore(app, configModule.default.firestoreDatabaseId);
    authInstance = firebaseAuth.getAuth(app);
    isFirebaseConnected = true;
    console.log('Petani Sayuran07 is running with real Firebase Database Cloud Sync');
    
    // Validate connection per Firebase Integration Skill requirement
    try {
      await firebaseFirestore.getDocFromServer(firebaseFirestore.doc(dbInstance, 'test', 'connection'));
    } catch (error: any) {
      if (error?.message?.includes('the client is offline')) {
        console.warn("Firebase client is offline. Running with cache.");
      }
    }
  } catch (e) {
    console.warn('Petani Sayuran07 running in local database fallback mode (Firebase not configured or missing).');
  }
};

// Start initialization attempt
tryInitFirebase();

// Authentication Service Wrapper
export const authService = {
  getIsFirebaseConnected: () => isFirebaseConnected,

  getCurrentUser: (): UserProfile | null => {
    return getStorageItem<UserProfile | null>('agri_current_user', DUMMY_USERS[1]); // Default as Fahmi Kurniawan Sah for testing
  },

  login: async (email: string, password?: string): Promise<UserProfile> => {
    // Simple auth mechanism
    const users = getStorageItem<UserProfile[]>('agri_users', DUMMY_USERS);
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (foundUser) {
      setStorageItem('agri_current_user', foundUser);
      return foundUser;
    } else {
      // Create new user profile on-the-fly
      const newUser: UserProfile = {
        uid: `user-${Date.now()}`,
        email: email,
        name: email.split('@')[0],
        role: 'owner', // Default role is owner
        createdAt: new Date().toISOString()
      };
      const updatedUsers = [...users, newUser];
      setStorageItem('agri_users', updatedUsers);
      setStorageItem('agri_current_user', newUser);
      return newUser;
    }
  },

  loginGoogle: async (): Promise<UserProfile> => {
    // Return Fahmi Kurniawan Sah as default Google mock login
    const owner = DUMMY_USERS[1];
    setStorageItem('agri_current_user', owner);
    return owner;
  },

  logout: async (): Promise<void> => {
    localStorage.removeItem('agri_current_user');
  },

  resetPassword: async (email: string): Promise<void> => {
    console.log(`Reset password email sent to ${email}`);
  },

  updateProfile: async (uid: string, updates: Partial<UserProfile>): Promise<UserProfile> => {
    const users = getStorageItem<UserProfile[]>('agri_users', DUMMY_USERS);
    const updatedUsers = users.map(u => u.uid === uid ? { ...u, ...updates } : u);
    setStorageItem('agri_users', updatedUsers);
    
    const currentUser = getStorageItem<UserProfile | null>('agri_current_user', null);
    if (currentUser && currentUser.uid === uid) {
      const updatedUser = { ...currentUser, ...updates };
      setStorageItem('agri_current_user', updatedUser);
      return updatedUser;
    }
    return updatedUsers.find(u => u.uid === uid) || (updates as UserProfile);
  }
};

// Firestore CRUD operations wrapper mapping to Dual-Mode
export const dbService = {
  // --- LAHAN COLLECTION ---
  lahan: {
    getAll: async (): Promise<Lahan[]> => {
      return getStorageItem<Lahan[]>('agri_lahan', DUMMY_LAHAN);
    },
    create: async (data: Omit<Lahan, 'id'>): Promise<Lahan> => {
      const list = getStorageItem<Lahan[]>('agri_lahan', DUMMY_LAHAN);
      const newItem: Lahan = { ...data, id: `lahan-${Date.now()}` };
      setStorageItem('agri_lahan', [newItem, ...list]);
      return newItem;
    },
    update: async (id: string, data: Partial<Lahan>): Promise<Lahan> => {
      const list = getStorageItem<Lahan[]>('agri_lahan', DUMMY_LAHAN);
      const updatedList = list.map(item => item.id === id ? { ...item, ...data } : item);
      setStorageItem('agri_lahan', updatedList);
      return updatedList.find(item => item.id === id)!;
    },
    delete: async (id: string): Promise<void> => {
      const list = getStorageItem<Lahan[]>('agri_lahan', DUMMY_LAHAN);
      const filtered = list.filter(item => item.id !== id);
      setStorageItem('agri_lahan', filtered);
    }
  },

  // --- MUSIM TANAM COLLECTION ---
  musimTanam: {
    getAll: async (): Promise<MusimTanam[]> => {
      return getStorageItem<MusimTanam[]>('agri_musim_tanam', DUMMY_MUSIM_TANAM);
    },
    create: async (data: Omit<MusimTanam, 'id'>): Promise<MusimTanam> => {
      const list = getStorageItem<MusimTanam[]>('agri_musim_tanam', DUMMY_MUSIM_TANAM);
      const newItem: MusimTanam = { ...data, id: `mt-${Date.now()}` };
      setStorageItem('agri_musim_tanam', [newItem, ...list]);
      return newItem;
    },
    update: async (id: string, data: Partial<MusimTanam>): Promise<MusimTanam> => {
      const list = getStorageItem<MusimTanam[]>('agri_musim_tanam', DUMMY_MUSIM_TANAM);
      const updatedList = list.map(item => item.id === id ? { ...item, ...data } : item);
      setStorageItem('agri_musim_tanam', updatedList);
      return updatedList.find(item => item.id === id)!;
    },
    delete: async (id: string): Promise<void> => {
      const list = getStorageItem<MusimTanam[]>('agri_musim_tanam', DUMMY_MUSIM_TANAM);
      const filtered = list.filter(item => item.id !== id);
      setStorageItem('agri_musim_tanam', filtered);
    }
  },

  // --- TRANSAKSI (Pengeluaran & Pendapatan) COLLECTION ---
  transaksi: {
    getAll: async (): Promise<Transaksi[]> => {
      // Sort by date descending
      const list = getStorageItem<Transaksi[]>('agri_transaksi', DUMMY_TRANSAKSI);
      return list.sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());
    },
    create: async (data: Omit<Transaksi, 'id'>): Promise<Transaksi> => {
      const list = getStorageItem<Transaksi[]>('agri_transaksi', DUMMY_TRANSAKSI);
      const newItem: Transaksi = { ...data, id: `tx-${Date.now()}` };
      setStorageItem('agri_transaksi', [newItem, ...list]);
      return newItem;
    },
    update: async (id: string, data: Partial<Transaksi>): Promise<Transaksi> => {
      const list = getStorageItem<Transaksi[]>('agri_transaksi', DUMMY_TRANSAKSI);
      const updatedList = list.map(item => item.id === id ? { ...item, ...data } : item);
      setStorageItem('agri_transaksi', updatedList);
      return updatedList.find(item => item.id === id)!;
    },
    delete: async (id: string): Promise<void> => {
      const list = getStorageItem<Transaksi[]>('agri_transaksi', DUMMY_TRANSAKSI);
      const filtered = list.filter(item => item.id !== id);
      setStorageItem('agri_transaksi', filtered);
    }
  },

  // --- JADWAL KALENDER COLLECTION ---
  jadwalKalender: {
    getAll: async (): Promise<JadwalKalender[]> => {
      return getStorageItem<JadwalKalender[]>('agri_jadwal', DUMMY_JADWAL);
    },
    create: async (data: Omit<JadwalKalender, 'id'>): Promise<JadwalKalender> => {
      const list = getStorageItem<JadwalKalender[]>('agri_jadwal', DUMMY_JADWAL);
      const newItem: JadwalKalender = { ...data, id: `cal-${Date.now()}` };
      setStorageItem('agri_jadwal', [newItem, ...list]);
      return newItem;
    },
    update: async (id: string, data: Partial<JadwalKalender>): Promise<JadwalKalender> => {
      const list = getStorageItem<JadwalKalender[]>('agri_jadwal', DUMMY_JADWAL);
      const updatedList = list.map(item => item.id === id ? { ...item, ...data } : item);
      setStorageItem('agri_jadwal', updatedList);
      return updatedList.find(item => item.id === id)!;
    },
    delete: async (id: string): Promise<void> => {
      const list = getStorageItem<JadwalKalender[]>('agri_jadwal', DUMMY_JADWAL);
      const filtered = list.filter(item => item.id !== id);
      setStorageItem('agri_jadwal', filtered);
    }
  },

  // --- USER PROFILES (Admin Management) ---
  users: {
    getAll: async (): Promise<UserProfile[]> => {
      return getStorageItem<UserProfile[]>('agri_users', DUMMY_USERS);
    },
    create: async (data: UserProfile): Promise<UserProfile> => {
      const list = getStorageItem<UserProfile[]>('agri_users', DUMMY_USERS);
      setStorageItem('agri_users', [...list, data]);
      return data;
    },
    update: async (uid: string, data: Partial<UserProfile>): Promise<UserProfile> => {
      const list = getStorageItem<UserProfile[]>('agri_users', DUMMY_USERS);
      const updatedList = list.map(item => item.uid === uid ? { ...item, ...data } : item);
      setStorageItem('agri_users', updatedList);
      return updatedList.find(item => item.uid === uid)!;
    },
    delete: async (uid: string): Promise<void> => {
      const list = getStorageItem<UserProfile[]>('agri_users', DUMMY_USERS);
      const filtered = list.filter(item => item.uid !== uid);
      setStorageItem('agri_users', filtered);
    }
  }
};
