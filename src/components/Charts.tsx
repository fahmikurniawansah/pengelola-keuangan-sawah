/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Transaksi } from '../types';

interface ChartDataPoint {
  label: string;
  income: number;
  expense: number;
  profit: number;
}

// 1. Monthly Cashflow Chart
export const MonthlyCashflowChart: React.FC<{ transactions: Transaksi[] }> = ({ transactions }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Group transactions by month (last 6 months)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul'];
  const data: ChartDataPoint[] = months.map((month, idx) => {
    const monthNum = idx + 1;
    const monthlyTx = transactions.filter(tx => {
      const date = new Date(tx.tanggal);
      return date.getMonth() === idx && date.getFullYear() === 2026;
    });

    const income = monthlyTx.filter(t => t.tipe === 'pendapatan').reduce((sum, t) => sum + t.nominal, 0);
    const expense = monthlyTx.filter(t => t.tipe === 'pengeluaran').reduce((sum, t) => sum + t.nominal, 0);
    return {
      label: month,
      income,
      expense,
      profit: income - expense
    };
  });

  const maxVal = Math.max(...data.map(d => Math.max(d.income, d.expense, 1000000))) || 30000000;
  const formatRupiah = (val: number) => {
    if (val >= 1000000) return `Rp ${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `Rp ${(val / 1000).toFixed(0)}K`;
    return `Rp ${val}`;
  };

  return (
    <div className="relative p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white text-base">Arus Kas Bulanan (2026)</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">Pendapatan vs Pengeluaran</p>
        </div>
        <div className="flex gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
            <span className="w-3 h-3 bg-emerald-500 rounded-sm inline-block"></span>
            Pendapatan
          </div>
          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
            <span className="w-3 h-3 bg-red-400 rounded-sm inline-block"></span>
            Pengeluaran
          </div>
        </div>
      </div>

      <div className="h-64 flex items-end justify-between gap-2 pt-6 relative border-b border-gray-100 dark:border-gray-700">
        {/* Y-Axis lines */}
        {[0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <div 
            key={i} 
            className="absolute left-0 right-0 border-t border-dashed border-gray-100 dark:border-gray-700/60 pointer-events-none"
            style={{ bottom: `${ratio * 100}%` }}
          >
            <span className="absolute -top-2.5 left-0 text-[9px] font-mono text-gray-400 bg-white dark:bg-gray-800 pr-1.5 rounded-r">
              {formatRupiah(maxVal * ratio)}
            </span>
          </div>
        ))}

        {data.map((item, idx) => {
          const incHeight = (item.income / maxVal) * 100;
          const expHeight = (item.expense / maxVal) * 100;

          return (
            <div key={idx} className="flex-1 flex flex-col items-center group relative z-10">
              <div className="w-full flex justify-center items-end gap-1 h-48">
                {/* Income Bar */}
                <div 
                  className="w-3 sm:w-4 bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                  style={{ height: `${Math.max(incHeight, 2)}%` }}
                />
                {/* Expense Bar */}
                <div 
                  className="w-3 sm:w-4 bg-gradient-to-t from-red-500 to-red-400 rounded-t-sm transition-all duration-300 group-hover:brightness-110"
                  style={{ height: `${Math.max(expHeight, 2)}%` }}
                />
              </div>

              {/* X-Axis Label */}
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 mt-2">{item.label}</span>

              {/* Interactive Tooltip */}
              <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-2 bg-gray-900/95 dark:bg-gray-950/95 text-white p-2.5 rounded-lg shadow-xl text-[11px] transition-opacity duration-200 pointer-events-none z-30 min-w-[130px] border border-gray-800">
                <div className="font-bold border-b border-gray-800 pb-1 mb-1">{item.label} 2026</div>
                <div className="flex justify-between gap-4 mb-0.5">
                  <span className="text-emerald-400 font-semibold">Pendapatan:</span>
                  <span>Rp {item.income.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between gap-4 mb-1">
                  <span className="text-red-400 font-semibold">Pengeluaran:</span>
                  <span>Rp {item.expense.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between gap-4 border-t border-gray-800 pt-1 mt-0.5 font-bold">
                  <span>Keuntungan:</span>
                  <span className={item.profit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                    Rp {item.profit.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 2. Expense Category Donut / Progress List Chart
export const ExpenseCategoryChart: React.FC<{ transactions: Transaksi[] }> = ({ transactions }) => {
  const expenses = transactions.filter(t => t.tipe === 'pengeluaran');
  const totalExpense = expenses.reduce((sum, t) => sum + t.nominal, 0);

  // Group by category
  const categories: { name: string; value: number; color: string }[] = [
    { name: 'Bibit', value: 0, color: 'bg-emerald-500' },
    { name: 'Pupuk', value: 0, color: 'bg-green-500' },
    { name: 'Pestisida', value: 0, color: 'bg-teal-500' },
    { name: 'Tenaga Kerja', value: 0, color: 'bg-amber-500' },
    { name: 'Sewa Alat', value: 0, color: 'bg-blue-500' },
    { name: 'BBM', value: 0, color: 'bg-orange-500' },
    { name: 'Transportasi', value: 0, color: 'bg-indigo-500' },
    { name: 'Air', value: 0, color: 'bg-sky-500' },
    { name: 'Listrik', value: 0, color: 'bg-yellow-500' },
    { name: 'Lainnya', value: 0, color: 'bg-gray-400' }
  ];

  expenses.forEach(e => {
    const cat = categories.find(c => c.name === e.kategori);
    if (cat) cat.value += e.nominal;
    else categories[9].value += e.nominal; // add to Lainnya
  });

  const activeCategories = categories
    .filter(c => c.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between h-full">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-base">Distribusi Pengeluaran</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Berdasarkan Kategori Transaksi</p>
      </div>

      {activeCategories.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-gray-400">
          Belum ada data pengeluaran
        </div>
      ) : (
        <div className="space-y-3 flex-1 justify-center flex flex-col">
          {activeCategories.slice(0, 5).map((cat, i) => {
            const percentage = totalExpense > 0 ? (cat.value / totalExpense) * 100 : 0;
            return (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 ${cat.color} rounded-full inline-block`}></span>
                    {cat.name}
                  </span>
                  <span className="text-gray-900 dark:text-gray-100 font-semibold">
                    Rp {cat.value.toLocaleString('id-ID')} ({percentage.toFixed(0)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${cat.color} rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-4 flex justify-between items-center text-xs text-gray-500">
        <span>Total Pengeluaran:</span>
        <span className="font-bold text-gray-900 dark:text-white text-sm">
          Rp {totalExpense.toLocaleString('id-ID')}
        </span>
      </div>
    </div>
  );
};

// 3. Commodity Sales / Popularity Bar Chart
export const CommoditySalesChart: React.FC<{ transactions: Transaksi[] }> = ({ transactions }) => {
  const sales = transactions.filter(t => t.tipe === 'pendapatan' && t.komoditas);
  const totalSales = sales.reduce((sum, s) => sum + s.nominal, 0);

  // Group by Commodity name
  const commodityMap: { [key: string]: number } = {};
  sales.forEach(s => {
    const key = s.komoditas || 'Lainnya';
    commodityMap[key] = (commodityMap[key] || 0) + s.nominal;
  });

  const commodityData = Object.entries(commodityMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const maxVal = Math.max(...commodityData.map(d => d.value), 1000000);

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between h-full">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-base">Pendapatan Komoditas</h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Hasil Penjualan Komoditas Terlaris</p>
      </div>

      {commodityData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-gray-400">
          Belum ada data pendapatan komoditas
        </div>
      ) : (
        <div className="space-y-3.5 flex-1 justify-center flex flex-col">
          {commodityData.slice(0, 4).map((item, idx) => {
            const widthPct = (item.value / maxVal) * 100;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{item.name}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    Rp {item.value.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="border-t border-gray-100 dark:border-gray-700 pt-3 mt-4 flex justify-between items-center text-xs text-gray-500">
        <span>Total Omset Panen:</span>
        <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
          Rp {totalSales.toLocaleString('id-ID')}
        </span>
      </div>
    </div>
  );
};

// 4. Profit Margin Area / Card Summary
export const ProfitMarginChart: React.FC<{ transactions: Transaksi[] }> = ({ transactions }) => {
  const income = transactions.filter(t => t.tipe === 'pendapatan').reduce((sum, t) => sum + t.nominal, 0);
  const expense = transactions.filter(t => t.tipe === 'pengeluaran').reduce((sum, t) => sum + t.nominal, 0);
  const netProfit = income - expense;
  const marginPct = income > 0 ? (netProfit / income) * 100 : 0;

  return (
    <div className="p-4 bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl border border-emerald-900 shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-emerald-100 text-sm">Rasio Laba Bersih</h3>
            <p className="text-xs text-emerald-300">Efisiensi operasional kebun</p>
          </div>
          <span className="px-2.5 py-1 bg-white/10 text-emerald-300 rounded-full text-xs font-mono font-bold">
            SaaS Premium
          </span>
        </div>

        <div className="mt-6">
          <div className="text-4xl font-extrabold tracking-tight">
            {marginPct >= 0 ? '+' : ''}{marginPct.toFixed(1)}%
          </div>
          <p className="text-xs text-emerald-200 mt-1">
            Dari total omset kotor <span className="font-semibold">Rp {income.toLocaleString('id-ID')}</span>
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="text-emerald-300">Net Profit</span>
          <span className="font-semibold">Rp {netProfit.toLocaleString('id-ID')}</span>
        </div>
        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-yellow-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(Math.max(marginPct, 0), 100)}%` }}
          />
        </div>
        <div className="text-[10px] text-emerald-300 flex justify-between">
          <span>0%</span>
          <span>Target Lahan Sehat {'>'} 30%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
};
