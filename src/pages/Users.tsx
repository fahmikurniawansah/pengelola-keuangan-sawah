/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile, UserRole } from '../types';
import { Modal } from '../components/Modal';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  ShieldCheck, 
  Users, 
  Lock, 
  Mail, 
  UserPlus2,
  Check,
  Smartphone
} from 'lucide-react';

interface UsersProps {
  users: UserProfile[];
  onAddUser: (data: Omit<UserProfile, 'id'>) => Promise<void>;
  onUpdateUser: (id: string, data: Partial<UserProfile>) => Promise<void>;
  onDeleteUser: (id: string) => Promise<void>;
  currentUser: UserProfile;
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const UsersPage: React.FC<UsersProps> = ({
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  currentUser,
  triggerToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('worker');

  // RBAC Access Guard
  const isAdmin = currentUser.role === 'admin';

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-8 max-w-lg mx-auto">
        <div className="p-4 bg-red-100 dark:bg-red-950/30 text-red-650 dark:text-red-400 rounded-2xl mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="font-extrabold text-emerald-950 dark:text-emerald-50 text-lg">Akses Terbatas</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5 leading-relaxed font-semibold">
          Halaman Manajemen Pengguna dan Karyawan hanya dapat diakses oleh administrator sistem. Silakan beralih peran ke <strong className="text-emerald-800 dark:text-emerald-200 font-bold">Admin</strong> menggunakan panel profil di pojok kanan atas untuk uji coba.
        </p>
      </div>
    );
  }

  const openAddModal = () => {
    setSelectedUser(null);
    setName('');
    setEmail('');
    setPhone('');
    setRole('worker');
    setIsFormModalOpen(true);
  };

  const openEditModal = (u: UserProfile) => {
    setSelectedUser(u);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone || '');
    setRole(u.role);
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (u: UserProfile) => {
    if (u.uid === currentUser.uid) {
      triggerToast('warning', 'Tindakan Ditolak', 'Anda tidak dapat menghapus akun Anda sendiri.');
      return;
    }
    setSelectedUser(u);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      triggerToast('warning', 'Validasi Gagal', 'Nama lengkap dan email wajib diisi.');
      return;
    }

    try {
      if (selectedUser) {
        await onUpdateUser(selectedUser.uid, { name, email, phone, role });
        triggerToast('success', 'User Diperbarui', `Worker "${name}" berhasil diubah jabatannya.`);
      } else {
        await onAddUser({ name, email, phone, role, photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150' });
        triggerToast('success', 'User Ditambahkan', `Worker "${name}" berhasil didaftarkan.`);
      }
      setIsFormModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal', 'Terjadi kesalahan sistem.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    try {
      await onDeleteUser(selectedUser.id);
      triggerToast('success', 'User Dihapus', `Worker "${selectedUser.name}" berhasil dicabut hak aksesnya.`);
      setIsDeleteModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal', 'Tidak dapat menghapus user.');
    }
  };

  const filteredUsers = users.filter(u => {
    return u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
           u.email.toLowerCase().includes(searchQuery.toLowerCase()) || 
           u.role.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getRoleLabel = (r: UserRole) => {
    switch (r) {
      case 'admin': return 'Administrator';
      case 'owner': return 'Pemilik Lahan';
      case 'worker': return 'Buruh Tani / Worker';
    }
  };

  const getRoleColor = (r: UserRole) => {
    switch (r) {
      case 'admin': return 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border border-red-100 dark:border-red-900/10';
      case 'owner': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-100 dark:border-amber-900/10';
      case 'worker': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-100 dark:border-blue-900/10';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Manajemen Pengguna &amp; Buruh</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Daftarkan tim pengelola, buruh tani lapangan, dan sesuaikan peran akses (RBAC).</p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
        >
          <UserPlus2 className="w-4.5 h-4.5" />
          Daftarkan Pengguna
        </button>
      </div>

      {/* 2. Controls */}
      <div className="flex flex-col md:flex-row gap-3.5 bg-white dark:bg-[#151715] p-4 border border-emerald-50 dark:border-emerald-950/20 rounded-2xl shadow-sm">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, email, atau peran..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
          />
        </div>
      </div>

      {/* 3. Users list layout (Responsive bento cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-8">
            <Users className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Tidak Ada Anggota</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Coba sesuaikan kata pencarian Anda.</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div 
              key={user.uid}
              className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-5 shadow-sm hover:shadow-md hover:border-emerald-100 transition-all flex flex-col justify-between group relative"
            >
              <div className="space-y-4">
                {/* Header info */}
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F8FAF8] border border-emerald-50 dark:border-emerald-950/25">
                    <img 
                      src={user.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                      alt={user.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-850 dark:text-emerald-50 text-sm flex items-center gap-1.5">
                      {user.name}
                      {user.uid === currentUser.uid && (
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full font-black">Saya</span>
                      )}
                    </h3>
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-black uppercase mt-1.5 ${getRoleColor(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </div>
                </div>

                {/* Sub details */}
                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 font-bold">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-slate-400" />
                    <span>{user.phone || <span className="italic text-slate-300">Belum disetel</span>}</span>
                  </div>
                </div>
              </div>

              {/* CRUD controls */}
              <div className="border-t border-emerald-50/50 dark:border-emerald-950/15 pt-4 mt-5 flex justify-end gap-2">
                <button
                  onClick={() => openEditModal(user)}
                  className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-xl transition-all cursor-pointer"
                  title="Ubah Akses"
                >
                  <Edit className="w-4 h-4" />
                </button>
                {user.uid !== currentUser.uid && (
                  <button
                    onClick={() => openDeleteModal(user)}
                    className="p-2 text-slate-450 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                    title="Cabut Akses"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. CRUD Modals */}
      {/* Create / Edit User Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedUser ? 'Ubah Jabatan Pengguna' : 'Daftarkan Pengguna / Karyawan Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
            <input
              type="text"
              placeholder="e.g. Suroso Wahyudi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Alamat Email</label>
            <input
              type="email"
              placeholder="e.g. suroso@gmail.com"
              value={email}
              disabled={!!selectedUser}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white disabled:opacity-50 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Nomor Handphone (WhatsApp)</label>
            <input
              type="text"
              placeholder="e.g. 081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Peran Jabatan (RBAC)</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white font-semibold"
            >
              <option value="worker">Worker / Buruh Tani (Akses Input Data Lahan)</option>
              <option value="owner">Owner / Pemilik Sawah (Akses Keuangan &amp; Laporan)</option>
              <option value="admin">Administrator (Akses Sistem Penuh)</option>
            </select>
          </div>

          <div className="border-t border-emerald-50/50 dark:border-emerald-950/15 pt-4 mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2.5 border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs font-bold text-slate-500 hover:bg-[#F8FAF8] dark:hover:bg-[#1e201e] transition-all cursor-pointer"
            >
              Batalkan
            </button>
            <button
              type="submit"
              className="px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
            >
              Simpan Hak Akses
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Cabut Hak Akses Karyawan"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            Apakah Anda yakin ingin mencabut hak akses sistem Petani Sayuran07 untuk <strong className="text-slate-850 dark:text-[#F8FAF8] font-bold">"{selectedUser?.name}"</strong>? Pengguna ini tidak akan dapat login lagi.
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 border border-emerald-50 dark:border-emerald-950/20 text-xs font-bold rounded-xl text-slate-500 hover:bg-[#F8FAF8] dark:hover:bg-[#1e201e] cursor-pointer"
            >
              Batalkan
            </button>
            <button
              onClick={handleDeleteConfirm}
              className="px-4.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Cabut Hak Akses
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
