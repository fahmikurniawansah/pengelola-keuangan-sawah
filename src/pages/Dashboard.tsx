/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Transaksi, Lahan, MusimTanam } from '../types';
import { 
  MonthlyCashflowChart, 
  ExpenseCategoryChart, 
  CommoditySalesChart, 
  ProfitMarginChart 
} from '../components/Charts';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Calendar, 
  Loader2,
  FileSpreadsheet
} from 'lucide-react';

interface DashboardProps {
  transactions: Transaksi[];
  lahanList: Lahan[];
  musimTanamList: MusimTanam[];
  setActiveTab: (tab: string) => void;
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  lahanList, 
  musimTanamList, 
  setActiveTab,
  triggerToast
}) => {
  const [isLoading, setIsLoading] = useState(false);

  // Financial calculations
  const totalModal = 50000000; // Rp 50,000,000 baseline investment capital
  const totalPengeluaran = transactions
    .filter(t => t.tipe === 'pengeluaran')
    .reduce((sum, t) => sum + t.nominal, 0);

  const totalPendapatan = transactions
    .filter(t => t.tipe === 'pendapatan')
    .reduce((sum, t) => sum + t.nominal, 0);

  const labaBersih = totalPendapatan - totalPengeluaran;
  const sisaModal = totalModal - totalPengeluaran + totalPendapatan;

  // Percentage calculations
  const profitPercentageOfIncome = totalPendapatan > 0 ? (labaBersih / totalPendapatan) * 100 : 0;
  const expensePercentageOfCapital = totalModal > 0 ? (totalPengeluaran / totalModal) * 100 : 0;

  return (
    <div className="space-y-6">
      
      {/* 1. Greeting Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Kilas Keuangan Kebun</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Laporan finansial dan analisis produktivitas lahan real-time.</p>
        </div>
        
        {/* Quick Action Buttons */}
        <div className="flex gap-2.5">
          <button 
            onClick={() => setActiveTab('transaksi_pengeluaran')}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-all cursor-pointer shadow-md shadow-red-500/10"
          >
            <Plus className="w-4 h-4" />
            Catat Pengeluaran
          </button>
          <button 
            onClick={() => setActiveTab('transaksi_pendapatan')}
            className="inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <Plus className="w-4 h-4" />
            Catat Pendapatan
          </button>
        </div>
      </div>

      {/* 2. Top Metric Widget Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1: Total Modal / Base Capital */}
        <div className="p-5 bg-white dark:bg-[#151715] rounded-2xl border border-emerald-50 dark:border-emerald-950/30 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/20 rounded-xl text-blue-600 dark:text-blue-400">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-950/20 px-2 py-1 rounded-md">Kas &amp; Modal</span>
          </div>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Sisa Kas &amp; Modal</p>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Rp {sisaModal.toLocaleString('id-ID')}
          </h3>
          <div className="text-[10px] text-slate-400 mt-4 flex items-center gap-1">
            <span className="font-semibold">Modal Awal:</span>
            <span>Rp {totalModal.toLocaleString('id-ID')}</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Metric 2: Total Pengeluaran */}
        <div className="p-5 bg-white dark:bg-[#151715] rounded-2xl border border-emerald-50 dark:border-emerald-950/30 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-red-50 dark:bg-red-950/20 rounded-xl text-red-500 dark:text-red-400">
              <TrendingDown className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-950/20 px-2 py-1 rounded-md">-{expensePercentageOfCapital.toFixed(0)}%</span>
          </div>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Pengeluaran</p>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Rp {totalPengeluaran.toLocaleString('id-ID')}
          </h3>
          <div className="text-[10px] text-red-600 dark:text-red-400 mt-4 flex items-center gap-1 font-semibold">
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Melahap {expensePercentageOfCapital.toFixed(0)}% dari modal.</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Metric 3: Total Pendapatan */}
        <div className="p-5 bg-white dark:bg-[#151715] rounded-2xl border border-emerald-50 dark:border-emerald-950/30 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-1 rounded-md">Omset</span>
          </div>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Pendapatan</p>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Rp {totalPendapatan.toLocaleString('id-ID')}
          </h3>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-4 flex items-center gap-1 font-semibold">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Omset panen tercatat sehat.</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Metric 4: Keuntungan Bersih */}
        <div className={`p-5 rounded-2xl shadow-sm relative overflow-hidden group transition-all border
          ${labaBersih >= 0 
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-emerald-200/80 dark:shadow-none' 
            : 'bg-red-600 text-white border-red-600 shadow-red-200/80 dark:shadow-none'
          }
        `}>
          <div className="flex justify-between items-start mb-4">
            <div className="p-2.5 bg-white/20 backdrop-blur rounded-xl text-white">
              <DollarSign className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-wider">
              {labaBersih >= 0 ? 'Target Achieved' : 'Defisit'}
            </span>
          </div>
          <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${labaBersih >= 0 ? 'text-emerald-100' : 'text-red-100'}`}>
            Keuntungan Bersih
          </p>
          <h3 className="text-xl font-bold text-white">
            Rp {labaBersih.toLocaleString('id-ID')}
          </h3>
          <div className={`text-[10px] mt-4 flex items-center gap-1 font-semibold ${labaBersih >= 0 ? 'text-emerald-100' : 'text-red-100'}`}>
            <span>Nisbah Margin Bersih:</span>
            <span className="font-bold underline">
              {profitPercentageOfIncome.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* 3. Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Cashflow (Takes 2 columns in large screens) */}
        <div className="lg:col-span-2">
          <MonthlyCashflowChart transactions={transactions} />
        </div>
        {/* Profit ratio summary */}
        <div>
          <ProfitMarginChart transactions={transactions} />
        </div>
      </div>

      {/* 4. Second Row Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ExpenseCategoryChart transactions={transactions} />
        <CommoditySalesChart transactions={transactions} />
      </div>

      {/* 5. Recent Farm Activities */}
      <div className="w-full">
        
        {/* Recent Transactions List (Takes full width) */}
        <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 rounded-3xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-800 dark:text-emerald-50 text-base">Aktivitas Keuangan Terbaru</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Daftar pencatatan kas keluar &amp; masuk yang paling akhir.</p>
            </div>
            <button 
              onClick={() => setActiveTab('laporan')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Lihat Laporan
            </button>
          </div>

          <div className="overflow-x-auto">
            {transactions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm font-medium">
                Belum ada transaksi terekam.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-emerald-50 dark:border-emerald-950/20 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-3">Tanggal</th>
                    <th className="py-3 px-3">Jenis</th>
                    <th className="py-3 px-3">Keterangan</th>
                    <th className="py-3 px-3 text-right">Nominal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-50/60 dark:divide-emerald-950/10 text-xs">
                  {transactions.slice(0, 5).map((tx) => (
                    <tr key={tx.id} className="hover:bg-emerald-50/20 dark:hover:bg-emerald-950/10 transition-colors">
                      <td className="py-3.5 px-3 font-mono text-slate-500">{new Date(tx.tanggal).toLocaleDateString('id-ID')}</td>
                      <td className="py-3.5 px-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-block leading-none
                          ${tx.tipe === 'pendapatan' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300' 
                            : 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400'
                          }
                        `}>
                          {tx.tipe === 'pendapatan' ? 'Masuk' : 'Keluar'}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-medium text-slate-700 dark:text-gray-300">
                        <div className="font-semibold line-clamp-1">{tx.keterangan}</div>
                        <div className="flex gap-2.5 mt-0.5">
                          {tx.kategori && <span className="text-[10px] text-slate-400 font-medium">{tx.kategori}</span>}
                          {tx.komoditas && <span className="text-[10px] text-slate-400 font-medium">• {tx.komoditas}</span>}
                        </div>
                      </td>
                      <td className={`py-3.5 px-3 text-right font-bold font-mono
                        ${tx.tipe === 'pendapatan' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}
                      `}>
                        {tx.tipe === 'pendapatan' ? '+' : '-'} Rp {tx.nominal.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
