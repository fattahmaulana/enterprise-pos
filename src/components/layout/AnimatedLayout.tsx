import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Menu, LayoutDashboard, Receipt, BarChart3, Settings as SettingsIcon, X, Package } from 'lucide-react';
import { Page } from '../../App';

import { AppStrings } from '../../lib/strings';

interface Props {
  children: React.ReactNode;
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

export function AnimatedLayout({ children, currentPage, onPageChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: AppStrings.navDashboard, icon: LayoutDashboard },
    { id: 'inventory', label: AppStrings.navInventory, icon: Package },
    { id: 'transactions', label: AppStrings.navTransactions, icon: Receipt },
    { id: 'reports', label: AppStrings.navReports, icon: BarChart3 },
    { id: 'settings', label: AppStrings.navSettings, icon: SettingsIcon },
  ] as const;

  return (
    <div className="relative min-h-screen bg-slate-900 overflow-hidden font-sans" style={{ perspective: '1000px' }}>
      {/* Sidebar Background */}
      <div className="absolute inset-0 z-0 flex flex-col p-8 text-white w-72">
        <div className="flex items-center gap-3 mb-12 mt-4">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/30">
            P
          </div>
          <span className="text-2xl font-semibold tracking-tight">{AppStrings.appTitle}</span>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onPageChange(item.id);
                  setIsOpen(false);
                }}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'hover:bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-indigo-400' : ''} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pb-4">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10">
            <img src="https://picsum.photos/seed/avatar/100/100" alt="User" className="w-10 h-10 rounded-full" referrerPolicy="no-referrer" />
            <div className="flex flex-col items-start">
              <span className="text-sm font-medium">Jane Doe</span>
              <span className="text-xs text-slate-400">{AppStrings.adminRole}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <motion.div
        animate={isOpen ? 'open' : 'closed'}
        variants={{
          open: {
            scale: 0.85,
            x: 280,
            y: 0,
            borderRadius: 32,
            rotateY: -5,
            boxShadow: '-20px 0 40px rgba(0,0,0,0.3)'
          },
          closed: {
            scale: 1,
            x: 0,
            y: 0,
            borderRadius: 0,
            rotateY: 0,
            boxShadow: '0px 0 0px rgba(0,0,0,0)'
          }
        }}
        transition={{ type: 'spring', stiffness: 250, damping: 25 }}
        className="relative z-10 w-full min-h-screen bg-slate-50 origin-right overflow-hidden flex flex-col"
      >
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 -ml-2 rounded-full hover:bg-slate-200 transition-colors text-slate-700"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-xl font-semibold text-slate-800 capitalize">
              {currentPage}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => onPageChange('dashboard')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-full shadow-sm shadow-indigo-200 transition-all"
            >
              {AppStrings.newSale}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </motion.div>
    </div>
  );
}
