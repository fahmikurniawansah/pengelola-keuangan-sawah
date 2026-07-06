/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaksi } from '../types';
import { Modal } from '../components/Modal';
import { 
  Plus, 
  Search, 
  Calendar, 
  Tag, 
  Trash2, 
  Edit, 
  Eye, 
  ArrowDownCircle, 
  FileText,
  DollarSign,
  Receipt
} from 'lucide-react';

interface PengeluaranProps {
  transactions: Transaksi[];
  onAddTransaction: (data: Omit<Transaksi, 'id'>) => Promise<void>;
  onUpdateTransaction: (id: string, data: Partial<Transaksi>) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  userRole: 'admin' | 'owner' | 'worker';
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

const CATEGORIES = [
  'Bibit', 'Pupuk', 'Pestisida', 'Tenaga Kerja', 'Sewa Alat', 
  'BBM', 'Transportasi', 'Air', 'Listrik', 'Lainnya'
] as const;

export const TransaksiPengeluaranPage: React.FC<PengeluaranProps> = ({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  userRole,
  triggerToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState('');

  // Table pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaksi | null>(null);

  // Form Fields
  const [tanggal, setTanggal] = useState('');
  const [nominal, setNominal] = useState<number>(0);
  const [keterangan, setKeterangan] = useState('');
  const [kategori, setKategori] = useState<Transaksi['kategori']>('Bibit');
  const [buktiUrl, setBuktiUrl] = useState('');

  const openAddModal = () => {
    setSelectedTx(null);
    setTanggal(new Date().toISOString().split('T')[0]);
    setNominal(0);
    setKeterangan('');
    setKategori('Bibit');
    setBuktiUrl('https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400');
    setIsFormModalOpen(true);
  };

  const openEditModal = (tx: Transaksi) => {
    setSelectedTx(tx);
    setTanggal(tx.tanggal);
    setNominal(tx.nominal);
    setKeterangan(tx.keterangan);
    setKategori(tx.kategori || 'Bibit');
    setBuktiUrl(tx.buktiUrl);
    setIsFormModalOpen(true);
  };

  const openDeleteModal = (tx: Transaksi) => {
    setSelectedTx(tx);
    setIsDeleteModalOpen(true);
  };

  const openReceiptModal = (tx: Transaksi) => {
    setSelectedTx(tx);
    setIsReceiptModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal || nominal <= 0 || !keterangan) {
      triggerToast('warning', 'Validasi Gagal', 'Harap isi semua field dan nominal harus lebih dari 0.');
      return;
    }

    try {
      if (selectedTx) {
        await onUpdateTransaction(selectedTx.id, { 
          tipe: 'pengeluaran', tanggal, nominal, keterangan, kategori, buktiUrl 
        });
        triggerToast('success', 'Transaksi Diubah', 'Pengeluaran berhasil diperbarui.');
      } else {
        await onAddTransaction({ 
          tipe: 'pengeluaran', tanggal, nominal, keterangan, kategori, buktiUrl 
        });
        triggerToast('success', 'Transaksi Ditambahkan', 'Pencatatan pengeluaran baru berhasil disimpan.');
      }
      setIsFormModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menyimpan', 'Terjadi kesalahan sistem.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedTx) return;
    try {
      await onDeleteTransaction(selectedTx.id);
      triggerToast('success', 'Transaksi Dihapus', 'Pencatatan pengeluaran berhasil dihapus.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menghapus', 'Tidak dapat menghapus transaksi.');
    }
  };

  // Filter items
  const rawExpenses = transactions.filter(t => t.tipe === 'pengeluaran');
  const filteredExpenses = rawExpenses.filter(tx => {
    const matchesSearch = tx.keterangan.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (tx.kategori && tx.kategori.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCat = catFilter === 'all' || tx.kategori === catFilter;
    const matchesDate = !dateFilter || tx.tanggal === dateFilter;

    return matchesSearch && matchesCat && matchesDate;
  });

  // Pagination calculation
  const totalItems = filteredExpenses.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedExpenses = filteredExpenses.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const canEdit = userRole === 'admin' || userRole === 'owner';

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Transaksi Pengeluaran</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Kelola pencatatan biaya bibit, pupuk, upah buruh tani, dan perawatan.</p>
        </div>

        {canEdit && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <Plus className="w-4.5 h-4.5" />
            Catat Pengeluaran Baru
          </button>
        )}
      </div>

      {/* 2. Filters & Searches */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 bg-white dark:bg-[#151715] p-4.5 border border-emerald-50 dark:border-emerald-950/30 rounded-2xl shadow-sm">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari deskripsi pengeluaran..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
          />
        </div>

        <div>
          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
          >
            <option value="all">Semua Kategori</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-4 py-2 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
          />
        </div>
      </div>

      {/* 3. Main Data Table */}
      <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {paginatedExpenses.length === 0 ? (
            <div className="text-center py-16 p-8">
              <ArrowDownCircle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Tidak Ada Transaksi</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Sesuaikan filter atau masukkan transaksi baru.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-emerald-50 dark:border-emerald-950/20 bg-[#F8FAF8] dark:bg-[#1a1c1a]/50 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Tanggal</th>
                  <th className="py-4 px-4">Kategori</th>
                  <th className="py-4 px-6">Keterangan</th>
                  <th className="py-4 px-4">Kwitansi / Bukti</th>
                  <th className="py-4 px-4 text-right">Nominal</th>
                  {canEdit && <th className="py-4 px-6 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50/30 dark:divide-emerald-950/15 text-xs">
                {paginatedExpenses.map((tx) => (
                  <tr key={tx.id} className="hover:bg-emerald-50/10 dark:hover:bg-emerald-950/10 transition-colors">
                    
                    <td className="py-4 px-6 font-mono text-slate-500">
                      {new Date(tx.tanggal).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 rounded-full border border-slate-200/50 dark:border-slate-700/30">
                        <Tag className="w-3 h-3 text-emerald-500" />
                        {tx.kategori}
                      </span>
                    </td>

                    <td className="py-4 px-6 font-semibold text-slate-800 dark:text-emerald-50">
                      {tx.keterangan}
                    </td>

                    <td className="py-4 px-4">
                      <button
                        onClick={() => openReceiptModal(tx)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline bg-emerald-500/10 hover:bg-emerald-500/15 px-2 py-1 rounded-md transition-all cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Lihat Bukti
                      </button>
                    </td>

                    <td className="py-4 px-4 text-right font-extrabold font-mono text-red-500 text-sm">
                      - Rp {tx.nominal.toLocaleString('id-ID')}
                    </td>

                    {canEdit && (
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(tx)}
                            className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-xl transition-all cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openDeleteModal(tx)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all cursor-pointer"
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

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-emerald-50 dark:border-emerald-950/20 flex justify-between items-center text-xs text-slate-550 dark:text-slate-400">
            <span>Menampilkan halaman {currentPage} dari {totalPages}</span>
            <div className="flex gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-3.5 py-1.5 bg-[#F8FAF8] hover:bg-emerald-50 dark:bg-[#1e201e] dark:hover:bg-emerald-950/20 border border-emerald-50/50 dark:border-emerald-950/20 rounded-lg disabled:opacity-40 transition-all font-semibold cursor-pointer"
              >
                Kembali
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-3.5 py-1.5 bg-[#F8FAF8] hover:bg-emerald-50 dark:bg-[#1e201e] dark:hover:bg-emerald-950/20 border border-emerald-50/50 dark:border-emerald-950/20 rounded-lg disabled:opacity-40 transition-all font-semibold cursor-pointer"
              >
                Lanjut
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Modals */}
      {/* Expense form modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedTx ? 'Ubah Catatan Pengeluaran' : 'Catat Pengeluaran Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Tanggal Pengeluaran</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Kategori Biaya</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Nominal Pengeluaran (Rupiah / Rp)</label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-xs font-bold text-gray-400">Rp</span>
              <input
                type="number"
                min="100"
                placeholder="0"
                value={nominal || ''}
                onChange={(e) => setNominal(parseInt(e.target.value) || 0)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Keterangan Pengeluaran</label>
            <input
              type="text"
              placeholder="e.g. Pembelian Pupuk Phonska 2 sak"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Simpan Link Bukti Kwitansi / Nota</label>
            <input
              type="text"
              placeholder="e.g. https://image-bukti.com/kwitansi.jpg"
              value={buktiUrl}
              onChange={(e) => setBuktiUrl(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
            />
            <p className="text-[10px] text-gray-400 mt-1">Kami telah memasang tautan nota standar untuk Anda uji coba.</p>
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
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-md shadow-red-500/10"
            >
              Simpan Pengeluaran
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Transaksi"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Apakah Anda yakin ingin menghapus catatan pengeluaran <strong className="text-gray-850 dark:text-gray-200">"{selectedTx?.keterangan}"</strong> sebesar <span className="text-red-500 font-bold">Rp {selectedTx?.nominal.toLocaleString('id-ID')}</span>? Tindakan ini tidak dapat dibatalkan.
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
              Hapus Catatan
            </button>
          </div>
        </div>
      </Modal>

      {/* Receipt view modal */}
      <Modal
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        title="Bukti Kwitansi Nota"
        size="sm"
      >
        <div className="space-y-4">
          <div className="h-64 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-50">
            <img 
              src={selectedTx?.buktiUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400'} 
              alt="Bukti Kwitansi" 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Keterangan Nota</h4>
            <p className="text-xs font-semibold text-gray-900 dark:text-white mt-1">{selectedTx?.keterangan}</p>
            <p className="text-xs text-red-500 font-bold mt-0.5">Jumlah: Rp {selectedTx?.nominal.toLocaleString('id-ID')}</p>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setIsReceiptModalOpen(false)}
              className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
            >
              Tutup Pratinjau
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
