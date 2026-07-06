/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService, authService } from './services/db';
import { UserProfile, Lahan, MusimTanam, Transaksi, JadwalKalender } from './types';
import { Layout } from './components/Layout';
import { Toast, ToastType } from './components/Toast';

// Pages
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { LahanPage } from './pages/Lahan';
import { MusimTanamPage } from './pages/MusimTanam';
import { TransaksiPengeluaranPage } from './pages/TransaksiPengeluaran';
import { TransaksiPendapatanPage } from './pages/TransaksiPendapatan';
import { LaporanPage } from './pages/Laporan';
import { KalenderPage } from './pages/Kalender';
import { UsersPage } from './pages/Users';
import { ProfilPage } from './pages/Profil';

export default function App() {
  // Navigation & Core States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Lists states
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [lahanList, setLahanList] = useState<Lahan[]>([]);
  const [musimTanamList, setMusimTanamList] = useState<MusimTanam[]>([]);
  const [transactions, setTransactions] = useState<Transaksi[]>([]);
  const [schedules, setSchedules] = useState<JadwalKalender[]>([]);

  // Toast States
  const [toasts, setToasts] = useState<Array<{ id: string; type: ToastType; title: string; message: string }>>([]);

  const triggerToast = (type: ToastType, title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, title, message }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Load Initial Application State
  useEffect(() => {
    const initAppData = async () => {
      try {
        setIsLoading(true);
        // Check current session
        const sessionUser = await authService.getCurrentUser();
        setCurrentUser(sessionUser);

        // Fetch datasets
        const fetchedUsers = await dbService.users.getAll();
        const fetchedLahan = await dbService.lahan.getAll();
        const fetchedMusim = await dbService.musimTanam.getAll();
        const fetchedTx = await dbService.transaksi.getAll();
        const fetchedSchedules = await dbService.jadwalKalender.getAll();

        setUsers(fetchedUsers);
        setLahanList(fetchedLahan);
        setMusimTanamList(fetchedMusim);
        setTransactions(fetchedTx);
        setSchedules(fetchedSchedules);

      } catch (err) {
        triggerToast('error', 'Gagal Memuat Data', 'Sistem gagal menyinkronkan data agribisnis.');
      } finally {
        setIsLoading(false);
      }
    };

    initAppData();
  }, []);

  // Sync users list whenever current user modifications occur
  const syncUsersList = async () => {
    const fetchedUsers = await dbService.users.getAll();
    setUsers(fetchedUsers);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setActiveTab('dashboard');
    triggerToast('info', 'Log Out Berhasil', 'Anda telah keluar dari dashboard Petani Sayuran07.');
  };

  // Demo switch role handler (RBAC switching)
  const handleRoleSwitch = (newRole: 'admin' | 'owner' | 'worker') => {
    if (!currentUser) return;
    const updated = { ...currentUser, role: newRole };
    setCurrentUser(updated);
    authService.updateProfile(currentUser.uid, { role: newRole });
    triggerToast('info', 'Peran Pengguna Berubah', `Peran disimulasikan sebagai: ${newRole.toUpperCase()}`);
  };

  // Lahan CRUD Operators
  const handleAddLahan = async (data: Omit<Lahan, 'id'>) => {
    const newItem = await dbService.lahan.create(data);
    setLahanList(prev => [newItem, ...prev]);
  };

  const handleUpdateLahan = async (id: string, data: Partial<Lahan>) => {
    await dbService.lahan.update(id, data);
    setLahanList(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
  };

  const handleDeleteLahan = async (id: string) => {
    await dbService.lahan.delete(id);
    setLahanList(prev => prev.filter(item => item.id !== id));
  };

  // Musim Tanam CRUD Operators
  const handleAddMusimTanam = async (data: Omit<MusimTanam, 'id'>) => {
    const newItem = await dbService.musimTanam.create(data);
    setMusimTanamList(prev => [newItem, ...prev]);
  };

  const handleUpdateMusimTanam = async (id: string, data: Partial<MusimTanam>) => {
    await dbService.musimTanam.update(id, data);
    setMusimTanamList(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
  };

  const handleDeleteMusimTanam = async (id: string) => {
    await dbService.musimTanam.delete(id);
    setMusimTanamList(prev => prev.filter(item => item.id !== id));
  };

  // Transaction CRUD Operators
  const handleAddTransaction = async (data: Omit<Transaksi, 'id'>) => {
    const newItem = await dbService.transaksi.create(data);
    setTransactions(prev => [newItem, ...prev]);
  };

  const handleUpdateTransaction = async (id: string, data: Partial<Transaksi>) => {
    await dbService.transaksi.update(id, data);
    setTransactions(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
  };

  const handleDeleteTransaction = async (id: string) => {
    await dbService.transaksi.delete(id);
    setTransactions(prev => prev.filter(item => item.id !== id));
  };

  // Calendar CRUD Operators
  const handleAddSchedule = async (data: Omit<JadwalKalender, 'id'>) => {
    const newItem = await dbService.jadwalKalender.create(data);
    setSchedules(prev => [newItem, ...prev]);
  };

  const handleUpdateSchedule = async (id: string, data: Partial<JadwalKalender>) => {
    await dbService.jadwalKalender.update(id, data);
    setSchedules(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
  };

  const handleDeleteSchedule = async (id: string) => {
    await dbService.jadwalKalender.delete(id);
    setSchedules(prev => prev.filter(item => item.id !== id));
  };

  // Users Management Operators
  const handleAddUser = async (data: Omit<UserProfile, 'uid' | 'createdAt'>) => {
    const payload: UserProfile = {
      ...data,
      uid: `user-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    await dbService.users.create(payload);
    await syncUsersList();
  };

  const handleUpdateUser = async (id: string, data: Partial<UserProfile>) => {
    await dbService.users.update(id, data);
    if (currentUser && currentUser.uid === id) {
      setCurrentUser(prev => prev ? { ...prev, ...data } : null);
    }
    await syncUsersList();
  };

  const handleDeleteUser = async (id: string) => {
    await dbService.users.delete(id);
    await syncUsersList();
  };

  // Render Page Router based on Active Tab
  const renderPage = () => {
    if (!currentUser) return null;

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            transactions={transactions} 
            lahanList={lahanList}
            musimTanamList={musimTanamList}
            setActiveTab={setActiveTab}
            triggerToast={triggerToast}
          />
        );
      case 'lahan':
        return (
          <LahanPage 
            lahanList={lahanList}
            onAddLahan={handleAddLahan}
            onUpdateLahan={handleUpdateLahan}
            onDeleteLahan={handleDeleteLahan}
            userRole={currentUser.role}
            triggerToast={triggerToast}
          />
        );
      case 'musim_tanam':
        return (
          <MusimTanamPage 
            musimTanamList={musimTanamList}
            lahanList={lahanList}
            onAddMusimTanam={handleAddMusimTanam}
            onUpdateMusimTanam={handleUpdateMusimTanam}
            onDeleteMusimTanam={handleDeleteMusimTanam}
            userRole={currentUser.role}
            triggerToast={triggerToast}
          />
        );
      case 'transaksi_pengeluaran':
        return (
          <TransaksiPengeluaranPage 
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            userRole={currentUser.role}
            triggerToast={triggerToast}
          />
        );
      case 'transaksi_pendapatan':
        return (
          <TransaksiPendapatanPage 
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            userRole={currentUser.role}
            triggerToast={triggerToast}
          />
        );
      case 'laporan':
        return (
          <LaporanPage 
            transactions={transactions}
            triggerToast={triggerToast}
          />
        );
      case 'kalender':
        return (
          <KalenderPage 
            schedules={schedules}
            onAddSchedule={handleAddSchedule}
            onUpdateSchedule={handleUpdateSchedule}
            onDeleteSchedule={handleDeleteSchedule}
            userRole={currentUser.role}
            triggerToast={triggerToast}
          />
        );
      case 'pengguna':
        return (
          <UsersPage 
            users={users}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            currentUser={currentUser}
            triggerToast={triggerToast}
          />
        );
      case 'profil':
        return (
          <ProfilPage 
            currentUser={currentUser}
            onUpdateUser={handleUpdateUser}
            onLogout={handleLogout}
            triggerToast={triggerToast}
          />
        );
      default:
        return <div className="text-center py-20 text-xs text-gray-400">Halaman belum tersedia</div>;
    }
  };

  // Root Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-xs font-bold text-gray-500 dark:text-gray-400 tracking-wider">PETANI SAYURAN07 SECURE SYSTEM</p>
      </div>
    );
  }

  // Not logged in -> Show Auth Portal
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <Login 
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            syncUsersList();
          }}
          triggerToast={triggerToast}
        />
        
        {/* Toast Alerts Overlay */}
        <div className="fixed bottom-5 right-5 z-55 flex flex-col gap-2 pointer-events-none">
          {toasts.map(t => (
            <Toast 
              key={t.id}
              type={t.type}
              title={t.title}
              message={t.message}
              onClose={() => removeToast(t.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  // Logged In -> Show Layout wrapper with active screen
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 font-sans antialiased transition-colors duration-300">
      
      <Layout 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onRoleSwitch={handleRoleSwitch}
      >
        {renderPage()}
      </Layout>

      {/* Toast Alerts Overlay */}
      <div className="fixed bottom-5 right-5 z-55 flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => (
          <Toast 
            key={t.id}
            type={t.type}
            title={t.title}
            message={t.message}
            onClose={() => removeToast(t.id)}
          />
        ))}
      </div>

    </div>
  );
}
