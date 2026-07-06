/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Lahan } from '../types';
import { Modal } from '../components/Modal';
import { 
  Plus, 
  Search, 
  MapPin, 
  Compass, 
  Layers, 
  Edit, 
  Trash2, 
  Image, 
  Info,
  Check,
  Slash
} from 'lucide-react';

interface LahanProps {
  lahanList: Lahan[];
  onAddLahan: (data: Omit<Lahan, 'id'>) => Promise<void>;
  onUpdateLahan: (id: string, data: Partial<Lahan>) => Promise<void>;
  onDeleteLahan: (id: string) => Promise<void>;
  userRole: 'admin' | 'owner' | 'worker';
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

const PRESET_PHOTOS = [
  { name: 'Sawah Padi', url: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=600' },
  { name: 'Kebun Jagung', url: 'https://images.unsplash.com/photo-1530973427-4622744c6685?w=600' },
  { name: 'Sawah Terasering', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600' },
  { name: 'Tanaman Sayur', url: 'https://images.unsplash.com/photo-1536882240095-0379873feb4e?w=600' }
];

export const LahanPage: React.FC<LahanProps> = ({
  lahanList,
  onAddLahan,
  onUpdateLahan,
  onDeleteLahan,
  userRole,
  triggerToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedLahan, setSelectedLahan] = useState<Lahan | null>(null);

  // Form Fields
  const [nama, setNama] = useState('');
  const [luas, setLuas] = useState<number>(1);
  const [lokasi, setLokasi] = useState('');
  const [jenisTanaman, setJenisTanaman] = useState('');
  const [status, setStatus] = useState<'Aktif' | 'Masa Bero' | 'Persiapan'>('Aktif');
  const [fotoUrl, setFotoUrl] = useState(PRESET_PHOTOS[0].url);

  const openAddModal = () => {
    setSelectedLahan(null);
    setNama('');
    setLuas(1);
    setLokasi('');
    setJenisTanaman('');
    setStatus('Aktif');
    setFotoUrl(PRESET_PHOTOS[0].url);
    setIsFormModalOpen(true);
  };

  const openEditModal = (lahan: Lahan) => {
    setSelectedLahan(lahan);
    setNama(lahan.nama);
    setLuas(lahan.luas);
    setLokasi(lahan.lokasi);
    setJenisTanaman(lahan.jenisTanaman);
    setStatus(lahan.status);
    setFotoUrl(lahan.fotoUrl);
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (lahan: Lahan) => {
    setSelectedLahan(lahan);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !lokasi || !jenisTanaman) {
      triggerToast('warning', 'Form Belum Lengkap', 'Nama, lokasi, dan jenis tanaman wajib diisi.');
      return;
    }

    try {
      if (selectedLahan) {
        await onUpdateLahan(selectedLahan.id, { nama, luas, lokasi, jenisTanaman, status, fotoUrl });
        triggerToast('success', 'Lahan Diperbarui', `Lahan "${nama}" berhasil diperbarui.`);
      } else {
        await onAddLahan({ nama, luas, lokasi, jenisTanaman, status, fotoUrl });
        triggerToast('success', 'Lahan Ditambahkan', `Lahan "${nama}" berhasil ditambahkan ke database.`);
      }
      setIsFormModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menyimpan', 'Terjadi kesalahan saat menyimpan data lahan.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedLahan) return;
    try {
      await onDeleteLahan(selectedLahan.id);
      triggerToast('success', 'Lahan Dihapus', `Lahan "${selectedLahan.nama}" berhasil dihapus.`);
      setIsDeleteModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menghapus', 'Tidak dapat menghapus lahan.');
    }
  };

  // Search & Filter execution
  const filteredLahan = lahanList.filter(lahan => {
    const matchesSearch = lahan.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          lahan.lokasi.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          lahan.jenisTanaman.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || lahan.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const canEdit = userRole === 'admin' || userRole === 'owner';

  return (
    <div className="space-y-6">
      
      {/* 1. Page Title & Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Manajemen Lahan</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Daftar luas wilayah sawah dan pembagian komoditas tani.</p>
        </div>

        {canEdit && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <Plus className="w-4.5 h-4.5" />
            Tambah Lahan Baru
          </button>
        )}
      </div>

      {/* 2. Filters & Search Controls */}
      <div className="flex flex-col md:flex-row gap-3.5 bg-white dark:bg-[#151715] p-4.5 border border-emerald-50 dark:border-emerald-950/30 rounded-2xl shadow-sm">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari lahan, lokasi, atau jenis tanaman..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
          />
        </div>

        <div className="flex gap-2 min-w-[200px]">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
          >
            <option value="all">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Masa Bero">Masa Bero (Rehat)</option>
            <option value="Persiapan">Persiapan</option>
          </select>
        </div>
      </div>

      {/* 3. Lahan Grid */}
      {filteredLahan.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 rounded-3xl p-8">
          <Layers className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Tidak Ada Lahan Ditemukan</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Gunakan kata kunci pencarian lain atau buat lahan baru.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
          {filteredLahan.map((lahan) => (
            <div 
              key={lahan.id}
              className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 rounded-3xl overflow-hidden shadow-sm hover:shadow-md hover:border-emerald-100 dark:hover:border-emerald-950/60 transition-all flex flex-col group relative"
            >
              {/* Lahan Image Cover */}
              <div className="h-44 overflow-hidden relative">
                <img 
                  src={lahan.fotoUrl} 
                  alt={lahan.nama} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold shadow-sm backdrop-blur-md text-white
                  ${lahan.status === 'Aktif' 
                    ? 'bg-emerald-600/85' 
                    : lahan.status === 'Persiapan' 
                    ? 'bg-blue-600/85' 
                    : 'bg-amber-600/85'
                  }
                `}>
                  {lahan.status}
                </span>
              </div>

              {/* Lahan Body Details */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="font-bold text-slate-800 dark:text-emerald-50 text-base leading-tight">
                    {lahan.nama}
                  </h3>
                  
                  <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-emerald-500" />
                      <span>Luas: <strong className="text-slate-800 dark:text-slate-200">{lahan.luas} Ha</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      <span className="truncate">{lahan.lokasi}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-500" />
                      <span>Komoditas: <strong className="text-emerald-700 dark:text-emerald-400 font-bold">{lahan.jenisTanaman}</strong></span>
                    </div>
                  </div>
                </div>

                {/* CRUD Controls */}
                {canEdit && (
                  <div className="border-t border-emerald-50 dark:border-emerald-950/20 pt-4 mt-5 flex justify-end gap-2">
                    <button
                      onClick={() => openEditModal(lahan)}
                      className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-xl transition-all cursor-pointer"
                      title="Ubah Lahan"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openDeleteModal(lahan)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                      title="Hapus Lahan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. CRUD Modals */}
      {/* Add / Edit Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedLahan ? 'Ubah Informasi Lahan' : 'Tambah Lahan Pertanian Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Nama Lahan</label>
            <input
              type="text"
              placeholder="e.g. Sawah Kidul Blok B"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Luas (Hektar / Ha)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={luas}
                onChange={(e) => setLuas(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Jenis Tanaman Utama</label>
              <input
                type="text"
                placeholder="e.g. Padi IR64"
                value={jenisTanaman}
                onChange={(e) => setJenisTanaman(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Lokasi Geografis</label>
            <input
              type="text"
              placeholder="Kecamatan, Kabupaten, Koordinat (opsional)"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Status Lahan</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            >
              <option value="Aktif">Aktif (Sedang Ditanami)</option>
              <option value="Persiapan">Persiapan (Pembajakan / Penyemaian)</option>
              <option value="Masa Bero">Masa Bero (Rehat / Istirahat Lahan)</option>
            </select>
          </div>

          {/* Preset Photo Selector */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Image className="w-4 h-4 text-gray-400" />
              Pilih Foto Sampul Lahan
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {PRESET_PHOTOS.map((photo, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setFotoUrl(photo.url)}
                  className={`h-16 rounded-xl overflow-hidden relative border-2 transition-all cursor-pointer
                    ${fotoUrl === photo.url ? 'border-emerald-500 scale-95 shadow' : 'border-transparent hover:brightness-90'}
                  `}
                >
                  <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                  {fotoUrl === photo.url && (
                    <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                      <span className="bg-emerald-600 text-white p-0.5 rounded-full">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-50 dark:border-gray-800/80 pt-4 mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2.5 border border-gray-100 dark:border-gray-800 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Batalkan
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Simpan Lahan
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Lahan Pertanian"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Apakah Anda yakin ingin menghapus lahan <strong className="text-gray-800 dark:text-gray-200">"{selectedLahan?.nama}"</strong>? Tindakan ini permanen dan data transaksi terkait tidak akan terhapus namun asosiasi lahan akan hilang.
          </p>

          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 border border-gray-150 dark:border-gray-800 text-xs font-semibold rounded-xl text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Batalkan
            </button>
            <button
              onClick={handleDeleteConfirm}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Hapus Permanen
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
