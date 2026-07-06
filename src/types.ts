/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'owner' | 'worker';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  photoUrl?: string;
  phone?: string;
  createdAt: string;
}

export interface Lahan {
  id: string;
  nama: string;
  luas: number; // in Ha
  lokasi: string;
  jenisTanaman: string;
  status: 'Aktif' | 'Masa Bero' | 'Persiapan';
  fotoUrl: string;
}

export interface MusimTanam {
  id: string;
  komoditas: string;
  tanggalTanam: string;
  estimasiPanen: string;
  statusTanaman: 'Penyemaian' | 'Pertumbuhan' | 'Pembungaan' | 'Siap Panen' | 'Selesai';
  catatan: string;
  lahanId?: string; // Associated Lahan
}

export interface Transaksi {
  id: string;
  tipe: 'pengeluaran' | 'pendapatan';
  tanggal: string;
  nominal: number;
  keterangan: string;
  buktiUrl: string; // receipt image or placeholder
  
  // Only for Pengeluaran
  kategori?: 'Bibit' | 'Pupuk' | 'Pestisida' | 'Tenaga Kerja' | 'Sewa Alat' | 'BBM' | 'Transportasi' | 'Air' | 'Listrik' | 'Lainnya';
  
  // Only for Pendapatan
  komoditas?: string;
  beratPanen?: number; // in kg
  hargaPerKg?: number; // price per kg
  pembeli?: string;
}

export interface JadwalKalender {
  id: string;
  tipe: 'Tanam' | 'Pemupukan' | 'Penyemprotan' | 'Panen';
  tanggal: string;
  judul: string;
  deskripsi: string;
  status: 'Selesai' | 'Mendatang';
}
