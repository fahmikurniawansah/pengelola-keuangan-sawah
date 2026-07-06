/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { JadwalKalender } from '../types';
import { Modal } from '../components/Modal';
import { 
  Plus, 
  Check, 
  Clock, 
  Trash2, 
  Calendar, 
  Sprout, 
  Droplet, 
  FileText,
  BookmarkCheck,
  Sparkles,
  Award
} from 'lucide-react';

interface KalenderProps {
  schedules: JadwalKalender[];
  onAddSchedule: (data: Omit<JadwalKalender, 'id'>) => Promise<void>;
  onUpdateSchedule: (id: string, data: Partial<JadwalKalender>) => Promise<void>;
  onDeleteSchedule: (id: string) => Promise<void>;
  userRole: 'admin' | 'owner' | 'worker';
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const KalenderPage: React.FC<KalenderProps> = ({
  schedules,
  onAddSchedule,
  onUpdateSchedule,
  onDeleteSchedule,
  userRole,
  triggerToast
}) => {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCal, setSelectedCal] = useState<JadwalKalender | null>(null);

  // Form Fields
  const [tipe, setTipe] = useState<'Tanam' | 'Pemupukan' | 'Penyemprotan' | 'Panen'>('Tanam');
  const [tanggal, setTanggal] = useState('');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  const openAddModal = () => {
    setSelectedCal(null);
    setTipe('Tanam');
    setTanggal(new Date().toISOString().split('T')[0]);
    setJudul('');
    setDeskripsi('');
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (cal: JadwalKalender) => {
    setSelectedCal(cal);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal || !judul || !deskripsi) {
      triggerToast('warning', 'Validasi Gagal', 'Semua field wajib diisi.');
      return;
    }

    try {
      await onAddSchedule({ tipe, tanggal, judul, deskripsi, status: 'Mendatang' });
      triggerToast('success', 'Agenda Ditambahkan', `Jadwal "${judul}" berhasil ditambahkan.`);
      setIsFormModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal', 'Terjadi kesalahan sistem.');
    }
  };

  const handleStatusToggle = async (id: string, currentStatus: 'Selesai' | 'Mendatang') => {
    const nextStatus = currentStatus === 'Selesai' ? 'Mendatang' : 'Selesai';
    try {
      await onUpdateSchedule(id, { status: nextStatus });
      triggerToast('success', 'Status Diperbarui', `Jadwal ditandai sebagai ${nextStatus === 'Selesai' ? 'Selesai dikerjakan' : 'Mendatang'}.`);
    } catch (err) {
      triggerToast('error', 'Gagal', 'Tidak dapat memperbarui status agenda.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCal) return;
    try {
      await onDeleteSchedule(selectedCal.id);
      triggerToast('success', 'Agenda Dihapus', `Jadwal "${selectedCal.judul}" berhasil dihapus.`);
      setIsDeleteModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal', 'Tidak dapat menghapus jadwal.');
    }
  };

  const getIcon = (tipe: JadwalKalender['tipe']) => {
    switch (tipe) {
      case 'Tanam': return <Sprout className="w-5 h-5 text-emerald-500" />;
      case 'Pemupukan': return <Droplet className="w-5 h-5 text-blue-500" />;
      case 'Penyemprotan': return <BookmarkCheck className="w-5 h-5 text-amber-500" />;
      case 'Panen': return <Award className="w-5 h-5 text-rose-500" />;
    }
  };

  const getBorderColor = (tipe: JadwalKalender['tipe']) => {
    switch (tipe) {
      case 'Tanam': return 'border-l-emerald-500';
      case 'Pemupukan': return 'border-l-blue-500';
      case 'Penyemprotan': return 'border-l-amber-500';
      case 'Panen': return 'border-l-rose-500';
    }
  };

  const filteredSchedules = schedules.filter(cal => {
    if (activeFilter === 'all') return true;
    return cal.tipe === activeFilter;
  }).sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime());

  // Split into finished vs upcoming
  const upcoming = filteredSchedules.filter(s => s.status === 'Mendatang');
  const finished = filteredSchedules.filter(s => s.status === 'Selesai');

  const canEdit = userRole === 'admin' || userRole === 'owner' || userRole === 'worker';

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Kalender &amp; Aktivitas Tani</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Jadwalkan pembibitan, penyemprotan hama, pemupukan tanah, dan panen raya.</p>
        </div>

        {canEdit && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <Plus className="w-4.5 h-4.5" />
            Tambah Agenda Baru
          </button>
        )}
      </div>

      {/* 2. Interactive Schedule Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'Semua Agenda' },
          { id: 'Tanam', label: 'Jadwal Tanam' },
          { id: 'Pemupukan', label: 'Jadwal Pemupukan' },
          { id: 'Penyemprotan', label: 'Penyemprotan Hama' },
          { id: 'Panen', label: 'Jadwal Panen' }
        ].map(filter => (
          <button
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer
              ${activeFilter === filter.id 
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/10' 
                : 'bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 text-slate-500 dark:text-slate-400 hover:bg-emerald-50/50'
              }
            `}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* 3. Multi-Section Timeline Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Column 1: Agenda Mendatang (Upcoming tasks) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-emerald-50 dark:border-emerald-950/20 pb-3">
            <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
            <h3 className="font-bold text-slate-850 dark:text-emerald-50 text-base">Agenda Mendatang</h3>
          </div>

          {upcoming.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-6 text-slate-400 text-xs font-medium">
              <Sparkles className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              Semua agenda mendatang telah terselesaikan! Sungguh produktif.
            </div>
          ) : (
            <div className="space-y-3.5">
              {upcoming.map((cal) => (
                <div 
                  key={cal.id}
                  className={`bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl p-4.5 border-l-4 shadow-sm flex items-start gap-4 hover:border-emerald-100 dark:hover:border-emerald-950/30 transition-all ${getBorderColor(cal.tipe)}`}
                >
                  <div className="p-2 bg-[#F8FAF8] dark:bg-[#1e201e] rounded-xl flex-shrink-0">
                    {getIcon(cal.tipe)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-emerald-50 truncate">{cal.judul}</h4>
                      <span className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded flex items-center gap-1 flex-shrink-0">
                        <Clock className="w-3 h-3" />
                        {new Date(cal.tanggal).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed font-semibold">
                      {cal.deskripsi}
                    </p>

                    {/* Quick action checklist and remove */}
                    {canEdit && (
                      <div className="border-t border-emerald-50/50 dark:border-emerald-950/15 pt-3 mt-3.5 flex justify-between items-center text-xs">
                        <button
                          onClick={() => handleStatusToggle(cal.id, cal.status)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                        >
                          <Check className="w-4 h-4 font-black" />
                          Tandai Selesai
                        </button>
                        <button
                          onClick={() => openDeleteModal(cal)}
                          className="p-1.5 text-slate-450 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Agenda"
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
        </div>

        {/* Column 2: Riwayat Agenda Selesai (Completed history) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-emerald-50 dark:border-emerald-950/20 pb-3">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
            <h3 className="font-bold text-slate-850 dark:text-emerald-50 text-base">Aktivitas Selesai</h3>
          </div>

          {finished.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-3xl p-6 text-slate-400 text-xs font-medium">
              <BookmarkCheck className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              Belum ada aktivitas yang tuntas dikerjakan untuk filter ini.
            </div>
          ) : (
            <div className="space-y-3.5 opacity-80">
              {finished.map((cal) => (
                <div 
                  key={cal.id}
                  className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl p-4.5 border-l-4 shadow-sm flex items-start gap-4 border-l-slate-300 dark:border-l-slate-600"
                >
                  <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600 flex-shrink-0">
                    <Check className="w-5 h-5 font-black" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-sm text-slate-450 dark:text-slate-500 line-through truncate">{cal.judul}</h4>
                      <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded flex-shrink-0">
                        {new Date(cal.tanggal).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-450 dark:text-slate-500 mt-1.5 line-through">
                      {cal.deskripsi}
                    </p>

                    {/* Quick cancel-done and delete */}
                    {canEdit && (
                      <div className="border-t border-emerald-50/50 dark:border-emerald-950/15 pt-3 mt-3 flex justify-between items-center text-xs">
                        <button
                          onClick={() => handleStatusToggle(cal.id, cal.status)}
                          className="text-[11px] font-bold text-slate-450 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                        >
                          Batal Selesai
                        </button>
                        <button
                          onClick={() => openDeleteModal(cal)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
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
        </div>

        {/* Column end */}
      </div>

      {/* 4. Agenda Create Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title="Tambah Jadwal Kalender Tani"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Tipe Kegiatan</label>
              <select
                value={tipe}
                onChange={(e) => setTipe(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              >
                <option value="Tanam">Jadwal Tanam</option>
                <option value="Pemupukan">Jadwal Pemupukan</option>
                <option value="Penyemprotan">Penyemprotan Hama</option>
                <option value="Panen">Jadwal Panen</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Tanggal Pelaksanaan</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Judul Agenda</label>
            <input
              type="text"
              placeholder="e.g. Pemupukan Urea Tambahan 5 sak"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Deskripsi Lengkap / Intruksi Tugas</label>
            <textarea
              rows={3}
              placeholder="e.g. Sebarkan pupuk pada barisan bedengan merata. Hindari tumpukan pada pangkal batang tanaman."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white resize-none"
            />
          </div>

          <div className="border-t border-gray-50 dark:border-gray-800/80 pt-4 mt-5 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsFormModalOpen(false)}
              className="px-4 py-2.5 border border-gray-100 dark:border-gray-800 rounded-xl text-xs font-semibold text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Batalkan
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-500/10"
            >
              Simpan Agenda
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Jadwal Tani"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Apakah Anda yakin ingin menghapus agenda <strong className="text-gray-850 dark:text-gray-200">"{selectedCal?.judul}"</strong>? Agenda ini tidak akan terlihat lagi di kalender.
          </p>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 border border-gray-150 dark:border-gray-850 text-xs font-semibold rounded-xl text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800"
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
