/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaksi } from '../types';
import { 
  FileSpreadsheet, 
  Printer, 
  FileDown, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  ArrowRightLeft, 
  Filter,
  RefreshCw
} from 'lucide-react';

interface LaporanProps {
  transactions: Transaksi[];
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const LaporanPage: React.FC<LaporanProps> = ({ transactions, triggerToast }) => {
  const [timeframe, setTimeframe] = useState<'harian' | 'mingguan' | 'bulanan' | 'tahunan'>('bulanan');
  const [reportType, setReportType] = useState<'laba_rugi' | 'cash_flow' | 'rekap'>('laba_rugi');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // 1. Filter Transactions based on Timeframe or Custom Date
  const getFilteredTx = () => {
    let list = [...transactions];
    const now = new Date();

    if (customStartDate && customEndDate) {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      return list.filter(t => {
        const d = new Date(t.tanggal);
        return d >= start && d <= end;
      });
    }

    switch (timeframe) {
      case 'harian':
        // Today
        const todayStr = now.toISOString().split('T')[0];
        return list.filter(t => t.tanggal === todayStr);
      case 'mingguan':
        // Last 7 days
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return list.filter(t => new Date(t.tanggal) >= sevenDaysAgo);
      case 'tahunan':
        // Current Year 2026
        return list.filter(t => new Date(t.tanggal).getFullYear() === 2026);
      case 'bulanan':
      default:
        // Current Month (Jul 2026 / latest month)
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        return list.filter(t => {
          const d = new Date(t.tanggal);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        });
    }
  };

  const filteredTx = getFilteredTx();

  const totalMasuk = filteredTx.filter(t => t.tipe === 'pendapatan').reduce((sum, t) => sum + t.nominal, 0);
  const totalKeluar = filteredTx.filter(t => t.tipe === 'pengeluaran').reduce((sum, t) => sum + t.nominal, 0);
  const labaKotor = totalMasuk;
  const labaRugiBersih = totalMasuk - totalKeluar;

  // Grouping expenses by category for rekap
  const categorySummary: { [key: string]: number } = {};
  filteredTx.filter(t => t.tipe === 'pengeluaran').forEach(t => {
    const key = t.kategori || 'Lainnya';
    categorySummary[key] = (categorySummary[key] || 0) + t.nominal;
  });

  // Grouping income by commodity
  const commoditySummary: { [key: string]: number } = {};
  filteredTx.filter(t => t.tipe === 'pendapatan').forEach(t => {
    const key = t.komoditas || 'Lainnya';
    commoditySummary[key] = (commoditySummary[key] || 0) + t.nominal;
  });

  // Export functions
  const handlePrint = () => {
    window.print();
    triggerToast('info', 'Mencetak Laporan', 'Menyiapkan dialog cetak dokumen.');
  };

  const handleExportCSV = () => {
    if (filteredTx.length === 0) {
      triggerToast('warning', 'Ekspor Gagal', 'Tidak ada data untuk diekspor pada filter ini.');
      return;
    }

    // Build CSV Content
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'ID,Tanggal,Tipe,Kategori/Komoditas,Keterangan,Nominal,Pembeli/Kategori\r\n';

    filteredTx.forEach(t => {
      const row = [
        t.id,
        t.tanggal,
        t.tipe === 'pendapatan' ? 'MASUK' : 'KELUAR',
        t.tipe === 'pendapatan' ? (t.komoditas || '-') : (t.kategori || '-'),
        `"${t.keterangan.replace(/"/g, '""')}"`,
        t.nominal,
        t.tipe === 'pendapatan' ? (t.pembeli || '-') : '-'
      ].join(',');
      csvContent += row + '\r\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Petani_Sayuran07_${timeframe}_${reportType}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerToast('success', 'Ekspor Excel Berhasil', 'File laporan CSV/Excel berhasil diunduh.');
  };

  const handleExportPDF = () => {
    // PDF trigger fallback as standard print stylesheet
    window.print();
    triggerToast('success', 'Ekspor PDF Berhasil', 'Laporan siap diunduh dalam format PDF melalui dialog print.');
  };

  return (
    <div className="space-y-6 print:p-0 print:bg-white print:text-black">
      
      {/* 1. Header (hidden during print if needed, but keeping it elegant) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 dark:text-emerald-50 tracking-tight">Laporan Keuangan</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Analisis laba-rugi, ringkasan kas keluar masuk, dan rekapitulasi usaha.</p>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-slate-700 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 hover:bg-emerald-50/35 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            Cetak (Print)
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 hover:bg-emerald-100/50 rounded-xl transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            Ekspor Excel / CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-200/80 dark:shadow-none"
          >
            <FileDown className="w-4 h-4" />
            Simpan PDF
          </button>
        </div>
      </div>

      {/* 2. Selection Tabs & Filter controls */}
      <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 p-5 rounded-3xl shadow-sm space-y-4 print:hidden">
        
        {/* Row 1: Report Framework Selection */}
        <div className="flex border-b border-emerald-50/50 dark:border-emerald-950/25">
          {(['laba_rugi', 'cash_flow', 'rekap'] as const).map(type => (
            <button
              key={type}
              onClick={() => setReportType(type)}
              className={`px-5 py-3 text-xs font-bold tracking-wide border-b-2 transition-all cursor-pointer capitalize
                ${reportType === type 
                  ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                }
              `}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Row 2: Timeframe & Dates selectors */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap gap-1.5 bg-[#F8FAF8] dark:bg-[#1e201e] p-1.5 rounded-xl border border-emerald-50 dark:border-emerald-950/20">
            {(['harian', 'mingguan', 'bulanan', 'tahunan'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => {
                  setTimeframe(tf);
                  setCustomStartDate('');
                  setCustomEndDate('');
                }}
                className={`px-3.5 py-1.5 text-[10px] font-bold rounded-lg capitalize transition-all cursor-pointer
                  ${timeframe === tf && !customStartDate 
                    ? 'bg-white dark:bg-[#151715] text-emerald-900 dark:text-white shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }
                `}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Custom Date Filters */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span className="text-slate-400 font-bold flex items-center gap-1"><Filter className="w-3.5 h-3.5" /> Rentang:</span>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="px-3 py-1.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-lg text-xs"
            />
            <span className="text-slate-400 font-bold">s/d</span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="px-3 py-1.5 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-lg text-xs"
            />
            {(customStartDate || customEndDate) && (
              <button 
                onClick={() => {
                  setCustomStartDate('');
                  setCustomEndDate('');
                }}
                className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500 hover:text-red-500 cursor-pointer"
                title="Reset Rentang"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. REPORT VIEWS (Will render nicely on screen and print) */}
      <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/30 rounded-3xl p-6 md:p-8 shadow-sm">
        
        {/* Printable Document Header (shows only on print or when printing) */}
        <div className="hidden print:block border-b-2 border-emerald-600 pb-5 mb-8 text-black">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-black text-emerald-600">PETANI SAYURAN07 REPORT</h1>
              <p className="text-xs text-gray-500">Sistem Laporan Keuangan Tani Premium</p>
            </div>
            <div className="text-right text-xs">
              <p className="font-bold">Fahmi Kurniawan Sah (Pemilik)</p>
              <p>{new Date().toLocaleDateString('id-ID')}</p>
            </div>
          </div>
          <div className="text-center mt-6">
            <h2 className="text-lg font-bold uppercase tracking-wider">
              {reportType.replace('_', ' ')} - Periode {timeframe}
            </h2>
          </div>
        </div>

        {/* VIEW 1: LABA RUGI STATEMENT */}
        {reportType === 'laba_rugi' && (
          <div className="space-y-6">
            <div className="border-b border-emerald-50 dark:border-emerald-950/20 pb-4">
              <h3 className="font-bold text-slate-850 dark:text-emerald-50 text-base">Laporan Laba Rugi</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Breakdown pendapatan kotor, pengeluaran modal, dan akumulasi profit.</p>
            </div>

            <div className="space-y-4 text-xs">
              {/* Pendapatan Operasional */}
              <div>
                <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-2">1. Pendapatan Operasional</h4>
                <div className="space-y-2 border-l-2 border-emerald-500 pl-3.5">
                  {Object.entries(commoditySummary).length === 0 ? (
                    <div className="text-slate-400 italic">Tidak ada pendapatan tercatat</div>
                  ) : (
                    Object.entries(commoditySummary).map(([name, sum]) => (
                      <div key={name} className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">Penjualan {name}</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">Rp {sum.toLocaleString('id-ID')}</span>
                      </div>
                    ))
                  )}
                  <div className="flex justify-between border-t border-dashed border-emerald-50 dark:border-emerald-950/25 pt-2 font-bold text-emerald-600 dark:text-emerald-400">
                    <span>Total Pendapatan Kotor (Omset)</span>
                    <span>Rp {totalMasuk.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* Biaya Operasional / Pengeluaran */}
              <div>
                <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-2">2. Biaya Operasional (HPP)</h4>
                <div className="space-y-2 border-l-2 border-red-500 pl-3.5">
                  {Object.entries(categorySummary).length === 0 ? (
                    <div className="text-slate-400 italic">Tidak ada pengeluaran tercatat</div>
                  ) : (
                    Object.entries(categorySummary).map(([name, sum]) => (
                      <div key={name} className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">Biaya {name}</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">Rp {sum.toLocaleString('id-ID')}</span>
                      </div>
                    ))
                  )}
                  <div className="flex justify-between border-t border-dashed border-emerald-50 dark:border-emerald-950/25 pt-2 font-bold text-red-500">
                    <span>Total Beban Biaya</span>
                    <span>Rp {totalKeluar.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* Laba Bersih */}
              <div className="border-t-2 border-emerald-50 dark:border-emerald-950/25 pt-4 flex justify-between items-center text-sm">
                <div>
                  <span className="font-bold text-slate-850 dark:text-emerald-50">Laba / Rugi Bersih Usaha Tani</span>
                  <p className="text-[10px] text-slate-400 font-medium">Omset dikurangi seluruh biaya operasional.</p>
                </div>
                <span className={`text-lg font-black font-mono
                  ${labaRugiBersih >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}
                `}>
                  Rp {labaRugiBersih.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: CASH FLOW LEDGER */}
        {reportType === 'cash_flow' && (
          <div className="space-y-6">
            <div className="border-b border-emerald-50 dark:border-emerald-950/20 pb-4">
              <h3 className="font-bold text-slate-850 dark:text-emerald-50 text-base">Aliran Arus Kas (Cash Flow)</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Arus logbook transaksi kas masuk dan kas keluar berurutan.</p>
            </div>

            <div className="overflow-x-auto">
              {filteredTx.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">Tidak ada catatan cash flow pada periode ini</div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-emerald-50 dark:border-emerald-950/20 font-bold text-slate-400 uppercase text-[9px] tracking-wider">
                      <th className="py-2.5">Tanggal</th>
                      <th className="py-2.5">Keterangan</th>
                      <th className="py-2.5 text-right">Debit (Masuk)</th>
                      <th className="py-2.5 text-right">Kredit (Keluar)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50/20 dark:divide-emerald-950/15">
                    {filteredTx.map(t => (
                      <tr key={t.id} className="hover:bg-emerald-50/10 dark:hover:bg-emerald-950/10 transition-colors">
                        <td className="py-2.5 font-mono text-slate-500">{t.tanggal}</td>
                        <td className="py-2.5 font-bold text-slate-700 dark:text-slate-300">{t.keterangan}</td>
                        <td className="py-2.5 text-right font-extrabold text-emerald-650 dark:text-emerald-400 font-mono">
                          {t.tipe === 'pendapatan' ? `Rp ${t.nominal.toLocaleString('id-ID')}` : '-'}
                        </td>
                        <td className="py-2.5 text-right font-extrabold text-red-500 font-mono">
                          {t.tipe === 'pengeluaran' ? `Rp ${t.nominal.toLocaleString('id-ID')}` : '-'}
                        </td>
                      </tr>
                    ))}
                    {/* Sum row */}
                    <tr className="border-t-2 border-emerald-50 dark:border-emerald-950/20 font-bold bg-[#F8FAF8] dark:bg-[#1e201e]/50">
                      <td className="py-3 px-2" colSpan={2}>Jumlah Total Arus Periode</td>
                      <td className="py-3 text-right text-emerald-650 dark:text-emerald-400 font-mono font-black">Rp {totalMasuk.toLocaleString('id-ID')}</td>
                      <td className="py-3 text-right text-red-500 font-mono font-black">Rp {totalKeluar.toLocaleString('id-ID')}</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: REKAPITULASI (REKAP KATEGORI & SALES) */}
        {reportType === 'rekap' && (
          <div className="space-y-6">
            <div className="border-b border-emerald-50 dark:border-emerald-950/20 pb-4">
              <h3 className="font-bold text-slate-850 dark:text-emerald-50 text-base">Rekapitulasi Kategori</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">Rekapitulasi total pengeluaran per kategori dan penjualan komoditas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
              {/* Rekap Pengeluaran */}
              <div className="space-y-4">
                <h4 className="font-bold text-red-500 uppercase tracking-wider text-[10px] border-b border-red-100 pb-1.5">A. Pengeluaran Per Kategori</h4>
                {Object.keys(categorySummary).length === 0 ? (
                  <div className="text-slate-400 italic font-medium">Tidak ada rincian biaya</div>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(categorySummary).map(([cat, val]) => (
                      <div key={cat} className="flex justify-between border-b border-dashed border-emerald-50/20 dark:border-emerald-950/10 pb-1.5">
                        <span className="text-slate-600 dark:text-slate-400 font-bold">{cat}</span>
                        <span className="font-extrabold text-slate-800 dark:text-white">Rp {val.toLocaleString('id-ID')}</span>
                      </div>
                    ))}
                    <div className="flex justify-between border-t border-emerald-50 dark:border-emerald-950/20 pt-2 font-black text-red-500">
                      <span>Total Biaya HPP</span>
                      <span>Rp {totalKeluar.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Rekap Pendapatan */}
              <div className="space-y-4">
                <h4 className="font-bold text-emerald-600 uppercase tracking-wider text-[10px] border-b border-emerald-100 pb-1.5">B. Pendapatan Per Komoditas</h4>
                {Object.keys(commoditySummary).length === 0 ? (
                  <div className="text-slate-400 italic font-medium">Tidak ada rincian penjualan</div>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(commoditySummary).map(([com, val]) => (
                      <div key={com} className="flex justify-between border-b border-dashed border-emerald-50/20 dark:border-emerald-950/10 pb-1.5">
                        <span className="text-slate-600 dark:text-slate-400 font-bold">{com}</span>
                        <span className="font-extrabold text-slate-800 dark:text-white">Rp {val.toLocaleString('id-ID')}</span>
                      </div>
                    ))}
                    <div className="flex justify-between border-t border-emerald-50 dark:border-emerald-950/20 pt-2 font-black text-emerald-600 dark:text-emerald-400">
                      <span>Total Omset Tani</span>
                      <span>Rp {totalMasuk.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
