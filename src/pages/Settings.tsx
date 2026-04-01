import { motion } from 'motion/react';
import { Store, Bell, Shield, CreditCard } from 'lucide-react';

import { AppStrings } from '../lib/strings';

export function Settings() {
  const sections = [
    { id: 'store', label: AppStrings.storeDetails, icon: Store, description: AppStrings.storeDetailsDesc },
    { id: 'notifications', label: AppStrings.notifications, icon: Bell, description: AppStrings.notificationsDesc },
    { id: 'security', label: AppStrings.security, icon: Shield, description: AppStrings.securityDesc },
    { id: 'billing', label: AppStrings.billing, icon: CreditCard, description: AppStrings.billingDesc },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex flex-col md:flex-row min-h-[600px]">
          {/* Settings Sidebar */}
          <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-6">
            <nav className="space-y-2">
              {sections.map((section, i) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-colors ${
                      i === 0 ? 'bg-white shadow-sm text-indigo-600 font-medium' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon size={20} className={i === 0 ? 'text-indigo-600' : 'text-slate-400'} />
                    {section.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Settings Content */}
          <div className="flex-1 p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">{AppStrings.storeDetails}</h2>
            <p className="text-slate-500 mb-8">{AppStrings.storeDetailsDesc}</p>

            <form className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{AppStrings.storeName}</label>
                  <input
                    type="text"
                    defaultValue="POS Pro Flagship"
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{AppStrings.contactEmail}</label>
                  <input
                    type="email"
                    defaultValue="hello@pospro.com"
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{AppStrings.currency}</label>
                  <select className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all">
                    <option>IDR (Rp)</option>
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex justify-end">
                <button type="button" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-sm shadow-indigo-200 transition-all">
                  {AppStrings.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
