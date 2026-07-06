/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Transaksi } from '../types';
import { Modal } from '../components/Modal';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  ArrowUpRight, 
  FileText,
  User,
  Scale,
  DollarSign,
  Receipt
} from 'lucide-react';

interface PendapatanProps {
  transactions: Transaksi[];
  onAddTransaction: (data: Omit<Transaksi, 'id'>) => Promise<void>;
  onUpdateTransaction: (id: string, data: Partial<Transaksi>) => Promise<void>;
  onDeleteTransaction: (id: string) => Promise<void>;
  userRole: 'admin' | 'owner' | 'worker';
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const TransaksiPendapatanPage: React.FC<PendapatanProps> = ({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  userRole,
  triggerToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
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
  const [komoditas, setKomoditas] = useState('');
  const [beratPanen, setBeratPanen] = useState<number>(0);
  const [hargaPerKg, setHargaPerKg] = useState<number>(0);
  const [pembeli, setPembeli] = useState('');
  const [buktiUrl, setBuktiUrl] = useState('');

  const openAddModal = () => {
    setSelectedTx(null);
    setTanggal(new Date().toISOString().split('T')[0]);
    setKomoditas('');
    setBeratPanen(0);
    setHargaPerKg(0);
    setPembeli('');
    setBuktiUrl('https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400');
    setIsFormModalOpen(true);
  };

  const openEditModal = (tx: Transaksi) => {
    setSelectedTx(tx);
    setTanggal(tx.tanggal);
    setKomoditas(tx.komoditas || '');
    setBeratPanen(tx.beratPanen || 0);
    setHargaPerKg(tx.hargaPerKg || 0);
    setPembeli(tx.pembeli || '');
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

  // Auto-calculated fields
  const calculatedTotal = beratPanen * hargaPerKg;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal || !komoditas || beratPanen <= 0 || hargaPerKg <= 0 || !pembeli) {
      triggerToast('warning', 'Validasi Gagal', 'Harap isi semua field dan berat serta harga harus di atas 0.');
      return;
    }

    try {
      if (selectedTx) {
        await onUpdateTransaction(selectedTx.id, { 
          tipe: 'pendapatan', 
          tanggal, 
          nominal: calculatedTotal, 
          keterangan: `Penjualan hasil panen ${komoditas} ke ${pembeli}`, 
          komoditas,
          beratPanen,
          hargaPerKg,
          pembeli,
          buktiUrl 
        });
        triggerToast('success', 'Transaksi Diubah', 'Catatan pendapatan berhasil diperbarui.');
      } else {
        await onAddTransaction({ 
          tipe: 'pendapatan', 
          tanggal, 
          nominal: calculatedTotal, 
          keterangan: `Penjualan hasil panen ${komoditas} ke ${pembeli}`, 
          komoditas,
          beratPanen,
          hargaPerKg,
          pembeli,
          buktiUrl 
        });
        triggerToast('success', 'Transaksi Ditambahkan', 'Pencatatan pendapatan hasil panen berhasil.');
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
      triggerToast('success', 'Transaksi Dihapus', 'Pencatatan pendapatan berhasil dihapus.');
      setIsDeleteModalOpen(false);
    } catch (err) {
      triggerToast('error', 'Gagal Menghapus', 'Tidak dapat menghapus transaksi.');
    }
  };

  // Filter items
  const rawRevenues = transactions.filter(t => t.tipe === 'pendapatan');
  const filteredRevenues = rawRevenues.filter(tx => {
    const matchesSearch = (tx.komoditas && tx.komoditas.toLowerCase().includes(searchQuery.toLowerCase())) || 
                          (tx.pembeli && tx.pembeli.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          tx.keterangan.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDate = !dateFilter || tx.tanggal === dateFilter;

    return matchesSearch && matchesDate;
  });

  // Pagination calculation
  const totalItems = filteredRevenues.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedRevenues = filteredRevenues.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const canEdit = userRole === 'admin' || userRole === 'owner';

  return (
    <div className="space-y-6">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Transaksi Pendapatan</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Kelola penjualan hasil bumi, sayuran, palawija, dan komoditas kebun.</p>
        </div>

        {canEdit && (
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <Plus className="w-4.5 h-4.5" />
            Catat Hasil Panen (Penjualan)
          </button>
        )}
      </div>

      {/* 2. Filters & Searches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 bg-white dark:bg-[#151715] p-4.5 border border-emerald-50 dark:border-emerald-950/30 rounded-2xl shadow-sm">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari komoditas, pembeli, atau keterangan..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-2.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
          />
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
          {paginatedRevenues.length === 0 ? (
            <div className="text-center py-16 p-8">
              <ArrowUpRight className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Tidak Ada Transaksi</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Sesuaikan filter atau masukkan penjualan panen baru.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-emerald-50 dark:border-emerald-950/20 bg-[#F8FAF8] dark:bg-[#1a1c1a]/50 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-6">Tanggal</th>
                  <th className="py-4 px-4">Komoditas</th>
                  <th className="py-4 px-4">Rincian Penjualan</th>
                  <th className="py-4 px-4">Pembeli (Kolektor)</th>
                  <th className="py-4 px-4">Kwitansi</th>
                  <th className="py-4 px-4 text-right">Total Pendapatan</th>
                  {canEdit && <th className="py-4 px-6 text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50/30 dark:divide-emerald-950/15 text-xs">
                {paginatedRevenues.map((tx) => (
                  <tr key={tx.id} className="hover:bg-emerald-50/10 dark:hover:bg-emerald-950/10 transition-colors">
                    
                    {/* Date */}
                    <td className="py-4 px-6 font-mono text-slate-500">
                      {new Date(tx.tanggal).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>

                    {/* Commodity */}
                    <td className="py-4 px-4 font-extrabold text-slate-850 dark:text-emerald-50">
                      {tx.komoditas}
                    </td>

                    {/* Weight and Price */}
                    <td className="py-4 px-4">
                      <div className="flex flex-col text-slate-700 dark:text-slate-300 font-semibold">
                        <span className="flex items-center gap-1 font-bold">
                          <Scale className="w-3.5 h-3.5 text-slate-400" />
                          {tx.beratPanen?.toLocaleString('id-ID')} Kg
                        </span>
                        <span className="text-[10px] text-slate-400">@ Rp {tx.hargaPerKg?.toLocaleString('id-ID')}/Kg</span>
                      </div>
                    </td>

                    {/* Buyer */}
                    <td className="py-4 px-4 text-slate-500 dark:text-slate-400 font-bold">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{tx.pembeli}</span>
                      </div>
                    </td>

                    {/* Receipt */}
                    <td className="py-4 px-4">
                      <button
                        onClick={() => openReceiptModal(tx)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline bg-emerald-500/10 hover:bg-emerald-500/15 px-2 py-1 rounded-md transition-all cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        Bukti Nota
                      </button>
                    </td>

                    {/* Total Profit */}
                    <td className="py-4 px-4 text-right font-extrabold font-mono text-emerald-650 dark:text-emerald-400 text-sm">
                      + Rp {tx.nominal.toLocaleString('id-ID')}
                    </td>

                    {/* Edit/Delete */}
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

        {/* Pagination */}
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
      {/* Income Form Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={selectedTx ? 'Ubah Catatan Penjualan Panen' : 'Catat Penjualan Hasil Bumi Baru'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Tanggal Penjualan</label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Nama Komoditas</label>
              <input
                type="text"
                placeholder="e.g. Padi Pandan Wangi"
                value={komoditas}
                onChange={(e) => setKomoditas(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Berat Panen (Kg)</label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                placeholder="0"
                value={beratPanen || ''}
                onChange={(e) => setBeratPanen(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Harga per Kg (Rp)</label>
              <input
                type="number"
                min="1"
                placeholder="0"
                value={hargaPerKg || ''}
                onChange={(e) => setHargaPerKg(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400">Total Pendapatan Terhitung Otomatis</label>
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                Rp {calculatedTotal.toLocaleString('id-ID')}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Pembeli (Pihak Ketiga / Koperasi)</label>
              <input
                type="text"
                placeholder="e.g. Bapak Sutarman / KUD Tani Makmur"
                value={pembeli}
                onChange={(e) => setPembeli(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">Link Bukti Pembayaran / Nota Penjualan</label>
            <input
              type="text"
              placeholder="e.g. https://image-bukti.com/pembayaran.jpg"
              value={buktiUrl}
              onChange={(e) => setBuktiUrl(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-850 border border-gray-100 dark:border-gray-800 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white"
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
              Simpan Pendapatan
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Hapus Transaksi Penjualan"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Apakah Anda yakin ingin menghapus catatan penjualan <strong className="text-gray-850 dark:text-gray-200">"{selectedTx?.komoditas}"</strong> ke <strong className="text-gray-800 dark:text-gray-200">{selectedTx?.pembeli}</strong> sebesar <span className="text-emerald-600 font-bold">Rp {selectedTx?.nominal.toLocaleString('id-ID')}</span>? Tindakan ini permanen.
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
        title="Nota Penjualan Hasil Bumi"
        size="sm"
      >
        <div className="space-y-4">
          <div className="h-64 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-50">
            <img 
              src={selectedTx?.buktiUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400'} 
              alt="Bukti Nota" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Komoditas</h4>
              <p className="font-semibold text-gray-900 dark:text-white mt-0.5">{selectedTx?.komoditas}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Pembeli</h4>
              <p className="font-semibold text-gray-900 dark:text-white mt-0.5">{selectedTx?.pembeli}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Berat Bersih</h4>
              <p className="font-semibold text-gray-900 dark:text-white mt-0.5">{selectedTx?.beratPanen} Kg</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Harga Satuan</h4>
              <p className="font-semibold text-gray-900 dark:text-white mt-0.5">Rp {selectedTx?.hargaPerKg?.toLocaleString('id-ID')}/Kg</p>
            </div>
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between items-center">
            <span className="text-xs text-gray-500 font-semibold">Total Omset:</span>
            <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
              Rp {selectedTx?.nominal.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setIsReceiptModalOpen(false)}
              className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
            >
              Selesai Membaca
            </button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
