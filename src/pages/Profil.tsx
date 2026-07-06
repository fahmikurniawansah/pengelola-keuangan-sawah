/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../types';
import { 
  User, 
  Smartphone, 
  Mail, 
  ShieldAlert, 
  Key, 
  Settings, 
  LogOut,
  Info,
  Sun,
  Moon,
  Award
} from 'lucide-react';

interface ProfilProps {
  currentUser: UserProfile;
  onUpdateUser: (id: string, data: Partial<UserProfile>) => Promise<void>;
  onLogout: () => void;
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const ProfilPage: React.FC<ProfilProps> = ({
  currentUser,
  onUpdateUser,
  onLogout,
  triggerToast
}) => {
  // General Profile Info States
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [photoUrl, setPhotoUrl] = useState(currentUser.photoUrl || '');

  // Password States
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      triggerToast('warning', 'Validasi Gagal', 'Nama lengkap tidak boleh kosong.');
      return;
    }

    try {
      await onUpdateUser(currentUser.id, { name, phone, photoUrl });
      triggerToast('success', 'Profil Diperbarui', 'Informasi profil Anda berhasil disimpan.');
    } catch (err) {
      triggerToast('error', 'Gagal', 'Terjadi kesalahan saat menyimpan profil.');
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      triggerToast('warning', 'Validasi Gagal', 'Semua field kata sandi wajib diisi.');
      return;
    }

    if (newPassword !== confirmPassword) {
      triggerToast('warning', 'Kata Sandi Berbeda', 'Kata sandi baru dan konfirmasi kata sandi tidak cocok.');
      return;
    }

    if (newPassword.length < 6) {
      triggerToast('warning', 'Kurang Aman', 'Kata sandi baru minimal harus 6 karakter.');
      return;
    }

    // Success Simulation
    triggerToast('success', 'Kata Sandi Diubah', 'Kata sandi akun Anda berhasil diperbarui.');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const getRoleLabel = (r: UserProfile['role']) => {
    switch (r) {
      case 'admin': return 'System Administrator';
      case 'owner': return 'Pemilik Usaha / Owner';
      case 'worker': return 'Pekerja Lapangan / Operator';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Pengaturan Profil</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Konfigurasikan informasi pribadi, ubah kata sandi, dan kelola preferensi akun.</p>
      </div>

      {/* 2. Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Col 1: Card Overview & Quick Summary */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-6 shadow-sm text-center">
            
            {/* Avatar display */}
            <div className="w-24 h-24 rounded-2xl overflow-hidden mx-auto bg-slate-50 relative group border border-emerald-50 dark:border-emerald-950/20">
              <img 
                src={photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                alt={currentUser.name} 
                className="w-full h-full object-cover"
              />
            </div>

            <h3 className="font-extrabold text-slate-800 dark:text-emerald-50 text-base mt-4">{currentUser.name}</h3>
            <span className="inline-block px-3 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase rounded-full mt-2 tracking-wide">
              {getRoleLabel(currentUser.role)}
            </span>

            {/* General details */}
            <div className="border-t border-emerald-50/50 dark:border-emerald-950/15 pt-4 mt-5 space-y-2.5 text-xs text-left text-slate-550 dark:text-slate-400 font-bold">
              <div className="flex items-center gap-2">
                <Mail className="w-4.5 h-4.5 text-slate-400" />
                <span className="truncate">{currentUser.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Smartphone className="w-4.5 h-4.5 text-slate-400" />
                <span>{currentUser.phone || <span className="italic text-slate-300">Belum disetel</span>}</span>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={onLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 mt-6 border border-red-100 dark:border-red-900/40 text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              Keluar Akun (Log Out)
            </button>
          </div>

          {/* Guidelines info card */}
          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/30 dark:border-emerald-900/40 p-5 rounded-3xl space-y-2 text-xs leading-relaxed text-emerald-800 dark:text-emerald-400 font-semibold">
            <h4 className="font-black flex items-center gap-1.5 text-sm text-emerald-900 dark:text-emerald-300">
              <Award className="w-4.5 h-4.5 text-emerald-600" />
              Petani Sayuran07 Pro
            </h4>
            <p>
              Gunakan perangkat lunak ini secara tertib untuk memaksimalkan efisiensi penanaman lahan, mengawasi kas masuk kolektor, dan melacak piutang tani secara komprehensif.
            </p>
          </div>
        </div>

        {/* Col 2 & 3: Editing forms */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card 1: Edit Profile */}
          <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="border-b border-emerald-50 dark:border-emerald-950/15 pb-4 mb-5">
              <h3 className="font-bold text-slate-800 dark:text-emerald-50 text-base">Ubah Biodata Akun</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Nama lengkap dan kontak handphone terdaftar.</p>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Nomor Telepon / WA</label>
                  <input
                    type="text"
                    value={phone}
                    placeholder="e.g. 0812xxxxxx"
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Tautan Avatar Foto</label>
                <input
                  type="text"
                  value={photoUrl}
                  placeholder="e.g. https://images.unsplash.com/photo-xxx"
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>

          {/* Card 2: Security Change Password */}
          <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-6 md:p-8 shadow-sm">
            <div className="border-b border-emerald-50 dark:border-emerald-950/15 pb-4 mb-5">
              <h3 className="font-bold text-slate-800 dark:text-emerald-50 text-base flex items-center gap-2">
                <Key className="w-5 h-5 text-slate-400" />
                Ubah Kata Sandi Keamanan
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Perbarui kunci rahasia akun secara berkala.</p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Kata Sandi Lama</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Kata Sandi Baru</label>
                  <input
                    type="password"
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Konfirmasi Sandi Baru</label>
                  <input
                    type="password"
                    placeholder="Ketik ulang sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
                >
                  Perbarui Kata Sandi
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
};
