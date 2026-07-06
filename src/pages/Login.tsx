/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { authService } from '../services/db';
import { UserProfile } from '../types';
import { Sprout, Mail, Lock, LogIn, Key, Loader2, ArrowLeft, ArrowRight, UserCheck } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: UserProfile) => void;
  triggerToast: (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, triggerToast }) => {
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Field validation and login trigger
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      triggerToast('warning', 'Validasi Gagal', 'Email dan Password wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await authService.login(email, password);
      triggerToast('success', 'Login Berhasil', `Selamat datang kembali, ${user.name}!`);
      onLoginSuccess(user);
    } catch (err: any) {
      triggerToast('error', 'Login Gagal', err.message || 'Periksa kembali kredensial Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name) {
      triggerToast('warning', 'Validasi Gagal', 'Semua field pendaftaran wajib diisi.');
      return;
    }

    setIsLoading(true);
    try {
      const user = await authService.login(email, password);
      // Update with the registration name
      const updated = await authService.updateProfile(user.uid, { name });
      triggerToast('success', 'Registrasi Berhasil', `Akun berhasil didaftarkan sebagai ${name}`);
      onLoginSuccess(updated);
    } catch (err: any) {
      triggerToast('error', 'Registrasi Gagal', err.message || 'Terjadi kesalahan saat mendaftar.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      triggerToast('warning', 'Validasi Gagal', 'Harap masukkan alamat email Anda.');
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword(email);
      triggerToast('info', 'Email Terkirim', `Tautan reset sandi telah dikirim ke ${email}`);
      setView('login');
    } catch (err: any) {
      triggerToast('error', 'Proses Gagal', 'Gagal mengirim email reset password.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      const user = await authService.loginGoogle();
      triggerToast('success', 'Google Login Sukses', `Selamat datang di Petani Sayuran07, ${user.name}!`);
      onLoginSuccess(user);
    } catch (err) {
      triggerToast('error', 'Google Login Gagal', 'Tidak dapat masuk menggunakan Akun Google.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] dark:bg-[#121412] flex flex-col justify-center items-center p-4 sm:p-6 transition-colors duration-200">
      
      {/* Upper Logo Indicator */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 bg-emerald-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-emerald-200/65 mb-4">
          <Sprout className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-black text-emerald-950 dark:text-emerald-50 tracking-tight">
          Petani <span className="text-emerald-600">Sayuran07</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-bold text-center max-w-xs leading-relaxed">
          Sistem Pengelola Keuangan dan Produktivitas Pertanian Modern
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/20 shadow-2xl shadow-emerald-950/5 rounded-3xl w-full max-w-md p-6 sm:p-8 transition-all">
        
        {/* Toggleable view templates */}
        {view === 'login' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-emerald-50">Selamat Datang Kembali</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Masuk untuk mengelola cashflow pertanian Anda</p>
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Alamat Email</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-11 pr-4 py-3 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white transition-all font-semibold"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Kata Sandi</label>
                  <button 
                    type="button" 
                    onClick={() => setView('forgot')}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-750 hover:underline"
                  >
                    Lupa Sandi?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white transition-all font-semibold"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-200/80 dark:shadow-none flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
                Masuk ke Dasbor
              </button>
            </form>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-emerald-50/50 dark:border-emerald-950/15"></div>
              <span className="flex-shrink mx-4 text-xs font-bold text-slate-405 dark:text-slate-500">atau masuk dengan</span>
              <div className="flex-grow border-t border-emerald-50/50 dark:border-emerald-950/15"></div>
            </div>

            {/* Google Authentication */}
            <button 
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full border border-emerald-50 dark:border-emerald-950/20 bg-white dark:bg-[#1e201e] hover:bg-[#F8FAF8] dark:hover:bg-[#151715] font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.74 14.93 1 12 1 7.37 1 3.42 3.66 1.48 7.55l3.78 2.93c.89-2.67 3.39-4.44 6.74-4.44z"/>
                <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.65 2.83c2.13-1.97 3.36-4.87 3.36-8.49z"/>
                <path fill="#FBBC05" d="M5.26 14.64c-.22-.67-.35-1.39-.35-2.14s.13-1.47.35-2.14L1.48 7.55C.53 9.45 0 11.62 0 14s.53 4.55 1.48 6.45l3.78-2.93c-.22-.67-.35-1.39-.35-2.14z"/>
                <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.92l-3.65-2.83c-1.01.68-2.3 1.08-4.31 1.08-3.35 0-5.85-1.77-6.74-4.44L1.48 16.8C3.42 20.34 7.37 23 12 23z"/>
              </svg>
              Masuk dengan Akun Google
            </button>

            <div className="text-center">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Belum memiliki akun? </span>
              <button 
                onClick={() => setView('register')}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-750 hover:underline"
              >
                Daftar Sekarang
              </button>
            </div>

            {/* Quick Demo Accounts Hints */}
            <div className="p-3.5 bg-[#F8FAF8] dark:bg-[#1e201e]/60 rounded-2xl border border-emerald-50/50 dark:border-emerald-950/15">
              <div className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">Akun Uji Coba Demo:</div>
              <div className="space-y-1 text-xs font-semibold">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span className="font-bold">Pemilik:</span>
                  <span>owner@petanisayuran07.com</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span className="font-bold">Admin:</span>
                  <span>admin@petanisayuran07.com</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span className="font-bold">Pekerja:</span>
                  <span>worker@petanisayuran07.com</span>
                </div>
              </div>
              <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-2 text-center font-bold">Sandi default: sembarang (bebas)</div>
            </div>
          </div>
        )}

        {view === 'register' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-emerald-50">Registrasi Akun Baru</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Gabung bersama Petani Sayuran07 dan kelola pertanian modern</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Nama Lengkap</label>
                <div className="relative">
                  <UserCheck className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Fahmi Kurniawan Sah"
                    className="w-full pl-11 pr-4 py-3 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white transition-all font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Alamat Email</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-11 pr-4 py-3 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white transition-all font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Kata Sandi</label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-11 pr-4 py-3 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white transition-all font-semibold"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-200/80 dark:shadow-none flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                Daftar Akun Baru
              </button>
            </form>

            <div className="text-center">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Sudah memiliki akun? </span>
              <button 
                onClick={() => setView('login')}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-750 hover:underline"
              >
                Masuk di Sini
              </button>
            </div>
          </div>
        )}

        {view === 'forgot' && (
          <div className="space-y-6">
            <button 
              onClick={() => setView('login')}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali Ke Login
            </button>

            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-emerald-50">Reset Kata Sandi</h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Kami akan mengirimkan email berisi petunjuk reset kata sandi Anda</p>
            </div>

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">Masukkan Email Terdaftar</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full pl-11 pr-4 py-3 bg-[#F8FAF8] dark:bg-[#1e201e] border border-emerald-50 dark:border-emerald-950/20 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:text-white transition-all font-semibold"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-200/80 dark:shadow-none flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Key className="w-5 h-5" />}
                Kirim Tautan Atur Ulang
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
