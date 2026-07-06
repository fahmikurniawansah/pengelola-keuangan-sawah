/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Map, 
  CalendarDays, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  FileBarChart2, 
  Calendar, 
  Users, 
  User, 
  LogOut, 
  Menu, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Sun, 
  Moon, 
  Sprout,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { UserProfile } from '../types';

interface LayoutProps {
  currentUser: UserProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onSwitchUser: (role: 'admin' | 'owner' | 'worker') => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onLogout,
  onSwitchUser,
  children
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Synchronize Dark Mode with Document Root
  useEffect(() => {
    // Default to dark mode for rich modern aesthetics
    const savedTheme = localStorage.getItem('agri_theme') || 'light';
    const darkPreferred = savedTheme === 'dark';
    setIsDarkMode(darkPreferred);
    if (darkPreferred) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    localStorage.setItem('agri_theme', nextMode ? 'dark' : 'light');
    if (nextMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Define sidebar menu items with role limits
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'owner', 'worker'] },
    { id: 'lahan', label: 'Data Lahan', icon: Map, roles: ['admin', 'owner', 'worker'] },
    { id: 'musim_tanam', label: 'Musim Tanam', icon: CalendarDays, roles: ['admin', 'owner', 'worker'] },
    { id: 'transaksi_pengeluaran', label: 'Transaksi Pengeluaran', icon: ArrowDownCircle, roles: ['admin', 'owner'] },
    { id: 'transaksi_pendapatan', label: 'Transaksi Pendapatan', icon: ArrowUpCircle, roles: ['admin', 'owner'] },
    { id: 'laporan', label: 'Laporan Keuangan', icon: FileBarChart2, roles: ['admin', 'owner'] },
    { id: 'kalender', label: 'Kalender Tani', icon: Calendar, roles: ['admin', 'owner', 'worker'] },
    { id: 'pengguna', label: 'Manajemen Pengguna', icon: Users, roles: ['admin'] },
    { id: 'profil', label: 'Profil Pengguna', icon: User, roles: ['admin', 'owner', 'worker'] },
  ];

  const allowedMenuItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  const getBreadcrumbTitle = () => {
    const activeItem = menuItems.find(item => item.id === activeTab);
    return activeItem ? activeItem.label : 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] dark:bg-[#121412] font-sans text-slate-800 dark:text-slate-100 flex transition-colors duration-200">
      
      {/* 1. Mobile Sidebar Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 2. Collapsible & Responsive Sidebar Drawer */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-45 bg-white dark:bg-[#191b19] border-r border-emerald-100 dark:border-emerald-950/40 transition-all duration-300 flex flex-col justify-between
          ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full lg:translate-x-0'}
          ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
        `}
      >
        <div>
          {/* Sidebar Logo Header */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-emerald-50 dark:border-emerald-950/20">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200/80 dark:shadow-none flex-shrink-0">
                <Sprout className="w-6 h-6" />
              </div>
              <span className={`font-bold text-lg text-emerald-900 dark:text-emerald-100 tracking-tight transition-opacity ${isSidebarCollapsed ? 'lg:opacity-0 w-0' : 'opacity-100'}`}>
                Petani Sayuran07
              </span>
            </div>
            
            {/* Collapse toggle (Desktop only) */}
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
            >
              {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>

            {/* Mobile Close Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-3 space-y-1 mt-4">
            {allowedMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 relative group
                    ${isActive 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-semibold' 
                      : 'text-slate-500 dark:text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/20 dark:hover:text-emerald-300 font-normal'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-300'}`} />
                  <span className={`transition-opacity whitespace-nowrap ${isSidebarCollapsed ? 'lg:hidden' : 'opacity-100'}`}>
                    {item.label}
                  </span>
                  {/* Tooltip on Hover in Collapsed state */}
                  {isSidebarCollapsed && (
                    <div className="absolute left-full ml-4 px-2 py-1 bg-slate-900 text-white text-xs rounded opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap">
                      {item.label}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Section */}
        <div className="border-t border-emerald-50 dark:border-emerald-950/20">
          {/* Tips Hari Ini */}
          {!isSidebarCollapsed && (
            <div className="p-4">
              <div className="bg-yellow-50 dark:bg-yellow-950/10 border border-yellow-200/50 dark:border-yellow-900/20 rounded-2xl p-4">
                <p className="text-[10px] font-bold text-yellow-800 dark:text-yellow-400 uppercase tracking-wider mb-1">Tips Hari Ini</p>
                <p className="text-[11px] text-yellow-700 dark:text-yellow-300 leading-relaxed font-medium">Waktu pemupukan jagung blok A tersisa 2 hari lagi. Siapkan stok NPK.</p>
              </div>
            </div>
          )}

          {/* Quick Mock Role Switcher for verification */}
          {!isSidebarCollapsed && (
            <div className="px-4 pb-3">
              <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-950/20 rounded-xl">
                <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-400 tracking-wider uppercase mb-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Demo Switch Role
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {(['admin', 'owner', 'worker'] as const).map(role => (
                    <button
                      key={role}
                      onClick={() => onSwitchUser(role)}
                      className={`text-[9px] font-bold py-1 rounded capitalize transition-all cursor-pointer
                        ${currentUser.role === role 
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' 
                          : 'bg-white dark:bg-[#1a1c1a] hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-emerald-50 dark:border-emerald-950/20 text-slate-500 dark:text-slate-400'
                        }
                      `}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Theme & Logout Buttons */}
          <div className={`p-4 border-t border-emerald-50 dark:border-emerald-950/10 flex items-center justify-between ${isSidebarCollapsed ? 'flex-col gap-3' : ''}`}>
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors cursor-pointer"
              title="Ganti Tema"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-500 animate-pulse" /> : <Moon className="w-5 h-5" />}
            </button>

            {!isSidebarCollapsed && (
              <div className="flex-1 ml-2.5 overflow-hidden">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight truncate">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-emerald-600 dark:text-emerald-400 capitalize font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  {currentUser.role}
                </div>
              </div>
            )}

            <button
              onClick={onLogout}
              className="p-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer"
              title="Keluar"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 3. Main Workspace Container */}
      <div 
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300
          ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'}
        `}
      >
        
        {/* Main Header Bar */}
        <header className="h-16 bg-white dark:bg-[#151715] border-b border-emerald-50 dark:border-emerald-950/20 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Hamburger Toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 lg:hidden flex-shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Indicator */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-medium overflow-hidden truncate">
              <span className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer font-semibold" onClick={() => setActiveTab('dashboard')}>
                Petani Sayuran07
              </span>
              <span>/</span>
              <span className="text-slate-800 dark:text-slate-200 font-bold truncate">
                {getBreadcrumbTitle()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Real-time Indicator or Today's date */}
            <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-[#1a1c1a] px-4.5 py-1.5 rounded-full border border-emerald-50 dark:border-emerald-950/10 shadow-sm">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            {/* Profile Dropdown Trigger */}
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 p-1 rounded-full hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-colors focus:outline-none cursor-pointer"
              >
                <img 
                  src={currentUser.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'} 
                  alt={currentUser.name} 
                  className="w-8 h-8 rounded-full border-2 border-emerald-150 dark:border-emerald-950 object-cover"
                />
                <span className="hidden sm:inline text-xs font-bold text-slate-700 dark:text-slate-200">
                  {currentUser.name.split(' ')[0]}
                </span>
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-2.5 w-56 bg-white dark:bg-[#151715] border border-emerald-50 dark:border-emerald-950/40 shadow-xl rounded-2xl p-2 z-50 animate-fade-in">
                    <div className="px-3.5 py-3 border-b border-emerald-50 dark:border-emerald-950/20">
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{currentUser.name}</div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">{currentUser.email}</div>
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold capitalize mt-1.5 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded w-max">
                        Role: {currentUser.role}
                      </div>
                    </div>
                    <div className="p-1">
                      <button 
                        onClick={() => {
                          setActiveTab('profil');
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 rounded-xl transition-all cursor-pointer font-medium"
                      >
                        Pengaturan Profil
                      </button>
                      <button 
                        onClick={() => {
                          onLogout();
                          setIsProfileOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all mt-1 cursor-pointer font-medium"
                      >
                        Log Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Work Area Content */}
        <main className="flex-1 overflow-y-auto p-6 sm:p-8 bg-[#F8FAF8] dark:bg-[#121412] text-slate-800 dark:text-slate-100">
          {children}
        </main>
      </div>
    </div>
  );
};
