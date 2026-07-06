/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MusimTanam, Lahan } from '../types';
import { Modal } from '../components/Modal';
import { 
  Plus, 
  Search, 
  Calendar, 
  Map, 
  CheckCircle2, 
  Clock, 
  Edit, 
  Trash2, 
  FileText,
  Filter,
  Check
} from 'lucide-react';

interface MusimTanamProps {
  musimTanamList: MusimTanam[];
  lahanList: Lahan[];
  onAddMusimTanam: (data: Omit<MusimTanam, 'id'>) => Promise<void>;
  onUpdateMusimTanam: (id: string, data: Partial<MusimTanam>) => Promise<void>;
  onDeleteMusimTanam: (id: string) => Promise<void>;
  userRole: 'admin' | 'owner' | 'worker';
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const MusimTanamPage: React.FC<MusimTanamProps> = ({
  musimTanamList,
  lahanList,
  onAddMusimTanam,
  onUpdateMusimTanam,
  onDeleteMusimTanam,
  userRole,
  triggerToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedMT, setSelectedMT] = useState<MusimTanam | null>(null);

  // Form Fields
  const [komoditas, setKomoditas] = useState('');
  const [tanggalTanam, setTanggalTanam] = useState('');
  const [estimasiPanen, setEstimasiPanen] = useState('');
  const [statusTanaman, setStatusTanaman] = useState<MusimTanam['statusTanaman']>('Penyemaian');
  const [catatan, setCatatan] = useState('');
  const [lahanId, setLahanId] = useState('');

  const openAddModal = () => {
    setSelectedMT(null);
    setKomoditas('');
    setTanggalTanam(new Date().toISOString().split('T')[0]);
    setEstimasiPanen('');
    setStatusTanaman('Penyemaian');
    setCatatan('');
    setLahanId(lahanList[0]?.id || '');
    setIsFormModalOpen(true);
  };

  const openEditModal = (mt: MusimTanam) => {
    setSelectedMT(mt);
    setKomoditas(mt.komoditas);
    setTanggalTanam(mt.tanggalTanam);
    setEstimasiPanen(mt.estimasiPanen);
    setStatusTanaman(mt.statusTanaman);
    setCatatan(mt.catatan);
    setLahanId(mt.lahanId || '');
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (mt: MusimTanam) => {
    setSelectedMT(mt);
    setIsDeleteModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!komoditas || !tanggalTanam || !estimasiPanen || !lahanId) {
      triggerToast('warning', 'Form Belum Lengkap', 'Semua field (Komoditas, Tanggal, Estimasi Panen, dan Lahan) wajib diisi.');
      return;
    }

    try {
      if (selectedMT) {
        await onUpdateMusimTanam(selectedMT.id, { komoditas, tanggalTanam, estimasiPanen, statusTanaman, catatan, lahanId });
        triggerToast('success', 'Musim Tanam Diperbarui', `Siklus "${komoditas}" berhasil diperbarui.`);
      } else {
        await onAddMusimTanam({ komoditas, tanggalTanam, estimasiPanen, statusTanaman, catatan, lahanId });
        triggerToast('success', 'Musim Tanam Ditambahkan', `Siklus "${komoditas}" berhasil dijadwalkan.`);
      }
      setIsFormModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menyimpan', 'Terjadi kesalahan saat menyimpan data musim tanam.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedMT) return;
    try {
      await onDeleteMusimTanam(selectedMT.id);
      triggerToast('success', 'Musim Tanam Dihapus', `Siklus "${selectedMT.komoditas}" berhasil dihapus.`);
      setIsDeleteModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menghapus', 'Tidak dapat menghapus siklus tanam.');
    }
  };

  // Filters & Searches
  const filteredMT = musimTanamList.filter(mt => {
    const matchesSearch = mt.komoditas.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          mt.catatan.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || mt.statusTanaman === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getLahanName = (id?: string) => {
    const found = lahanList.find(l => l.id === id);
    return found ? found.nama : 'Lahan Umum';
  };

  const getStatusColor = (status: MusimTanam['statusTanaman']) => {
    switch (status) {
      case 'Selesai': return 'bg-slate-100 text-slate-750 dark:bg-slate-850 dark:text-slate-300 border border-slate-200/50 dark:border-slate-800/30';
      case 'Siap Panen': return 'bg-amber-50 text-amber-800 dark:bg-amber-950/35 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/30';
      case 'Pertumbuhan': return 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/35 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-900/30';
      case 'Pembungaan': return 'bg-pink-50 text-pink-800 dark:bg-pink-950/35 dark:text-pink-300 border border-pink-200/50 dark:border-pink-900/30';
      default: return 'bg-blue-50 text-blue-850 dark:bg-blue-950/35 dark:text-blue-300 border border-blue-200/50 dark:border-blue-900/30';
    }
  };

  const canEdit = userRole === 'admin' || userRole === 'owner';

  return (
    <div className="space-y-6">
      
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Musim Tanam (Siklus)</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Lacak fase pertumbuhan komoditas dan estimasi tanggal pemanenan.</p>
        </div>

        {canEdit && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <Plus className="w-4.5 h-4.5" />
            Mulai Siklus Tanam
          </button>
        )}
      </div>

      {/* 2. Search & Filters Bar */}
      <div className="flex flex-col md:flex-row gap-3.5 bg-white dark:bg-[#151715] p-4.5 border border-emerald-50 dark:border-emerald-950/30 rounded-2xl shadow-sm">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari komoditas, catatan, atau lahan..."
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
            <option value="all">Semua Status Fase</option>
            <option value="Penyemaian">Penyemaian (Sowing)</option>
            <option value="Pertumbuhan">Pertumbuhan (Vegetative)</option>
            <option value="Pembungaan">Pembungaan (Generative)</option>
            <option value="Siap Panen">Siap Panen</option>
            <option value="Selesai">Selesai (Panen Usai)</option>
          </select>
        </div>
      </div>

      {/* 3. Musim Tanam Responsive Table */}
      <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {filteredMT.length === 0 ? (
            <div className="text-center py-16 p-8">
              <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Tidak Ada Musim Tanam Ditemukan</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Silakan sesuaikan filter atau mulai pencatatan baru.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-emerald-50 dark:border-emerald-950/20 bg-[#F8FAF8] dark:bg-[#1a1c1a]/50 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Komoditas / Lahan</th>
                  <th className="py-4 px-4">Tanggal Tanam</th>
                  <th className="py-4 px-4">Estimasi Panen</th>
                  <th className="py-4 px-4">Fase Status</th>
                  <th className="py-4 px-6">Catatan Singkat</th>
                  {canEdit && <th className="py-4 px-6 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50/30 dark:divide-emerald-950/15 text-xs">
                {filteredMT.map((mt) => (
                  <tr key={mt.id} className="hover:bg-emerald-50/10 dark:hover:bg-emerald-950/10 transition-colors">
                    
                    {/* Commodity & Land */}
                    <td className="py-4 px-6 font-semibold">
                      <div className="text-slate-800 dark:text-emerald-50 text-sm font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
                        {mt.komoditas}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-semibold">
                        <Map className="w-3.5 h-3.5 text-emerald-500/80" />
                        {getLahanName(mt.lahanId)}
                      </div>
                    </td>

                    {/* Date Tanam */}
                    <td className="py-4 px-4 font-mono text-slate-500 dark:text-slate-400">
                      {new Date(mt.tanggalTanam).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>

                    {/* Date Panen */}
                    <td className="py-4 px-4 font-mono text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span>{new Date(mt.estimasiPanen).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold leading-none inline-block ${getStatusColor(mt.statusTanaman)}`}>
                        {mt.statusTanaman}
                      </span>
                    </td>

                    {/* Notes */}
                    <td className="py-4 px-6 max-w-xs">
                      <div className="text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed flex items-start gap-1.5">
                        <FileText className="w-4.5 h-4.5 text-slate-300 flex-shrink-0 mt-0.5" />
                        {mt.catatan || <span className="italic">Tidak ada catatan</span>}
                      </div>
                    </td>

                    {/* Edit/Delete controls */}
                    {canEdit && (
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(mt)}
                            className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-xl transition-all cursor-pointer"
                            title="Ubah Siklus"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(mt)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
                            title="Hapus Siklus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* 4. CRUD Modals */}
      {/* Create / Edit Season Form */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedMT ? 'Ubah Siklus Tanam' : 'Mulai Jadwalkan Siklus Tanam Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Nama Komoditas</label>
              <input
                type="text"
                placeholder="e.g. Padi IR64, Jagung Manis"
                value={komoditas}
                onChange={(e) => setKomoditas(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Lahan Penanaman</label>
              <select
                value={lahanId}
                onChange={(e) => setLahanId(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              >
                <option value="">-- Pilih Lahan --</option>
                {lahanList.map(l => (
                  <option key={l.id} value={l.id}>{l.nama} ({l.luas} Ha)</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Tanggal Mulai Tanam</label>
              <input
                type="date"
                value={tanggalTanam}
                onChange={(e) => setTanggalTanam(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Estimasi Tanggal Panen</label>
              <input
                type="date"
                value={estimasiPanen}
                onChange={(e) => setEstimasiPanen(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Status Pertumbuhan (Fase)</label>
            <select
              value={statusTanaman}
              onChange={(e) => setStatusTanaman(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            >
              <option value="Penyemaian">Penyemaian (Sowing)</option>
              <option value="Pertumbuhan">Pertumbuhan Vegetatif</option>
              <option value="Pembungaan">Pembungaan / Pembuahan (Generative)</option>
              <option value="Siap Panen">Siap Panen</option>
              <option value="Selesai">Selesai (Panen Selesai)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Catatan Musim Tanam</label>
            <textarea
              rows={3}
              placeholder="e.g. Kondisi cuaca baik, takaran pupuk NPK ditingkatkan 10%..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white resize-none"
            />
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
              Simpan Jadwal Siklus
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Season Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Siklus Tanam"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Apakah Anda yakin ingin menghapus data musim tanam <strong className="text-gray-800 dark:text-gray-200">"{selectedMT?.komoditas}"</strong>? Tindakan ini permanen dan tidak dapat dikembalikan.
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
