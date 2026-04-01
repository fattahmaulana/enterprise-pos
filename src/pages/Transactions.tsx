import { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Filter } from 'lucide-react';
import { usePosStore } from '../store/usePosStore';
import { format, parseISO } from 'date-fns';

import { AppStrings } from '../lib/strings';
import { formatCurrency } from '../lib/currency';

export function Transactions() {
  const { transactions } = usePosStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTransactions = transactions.filter(tx => 
    tx.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={AppStrings.searchTransactions}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-medium hover:bg-slate-50 transition-colors">
          <Filter size={20} />
          {AppStrings.filter}
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">{AppStrings.transactionId}</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">{AppStrings.date}</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">{AppStrings.items}</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500">{AppStrings.paymentMethod}</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-500 text-right">{AppStrings.amount}</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-slate-800">{tx.id}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {format(parseISO(tx.date), 'dd MMM yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600">
                      {tx.items.reduce((sum, item) => sum + item.quantity, 0)} {AppStrings.items.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      tx.paymentMethod === 'Cash' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                    }`}>
                      {tx.paymentMethod === 'Cash' ? AppStrings.cash : AppStrings.qris}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-800 text-right">
                    {formatCurrency(tx.total)}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    {AppStrings.noTransactions}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
