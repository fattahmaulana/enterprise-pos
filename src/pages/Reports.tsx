import { motion } from 'motion/react';
import { usePosStore } from '../store/usePosStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, parseISO } from 'date-fns';
import { Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { AppStrings } from '../lib/strings';
import { formatCurrency } from '../lib/currency';

export function Reports() {
  const { transactions } = usePosStore();

  // Process data for charts
  const revenueByDate = transactions.reduce((acc, tx) => {
    const date = format(parseISO(tx.date), 'MMM dd');
    acc[date] = (acc[date] || 0) + tx.total;
    return acc;
  }, {} as Record<string, number>);

  const lineData = Object.entries(revenueByDate)
    .map(([date, total]) => ({ date, total }))
    .reverse(); // Assuming transactions are newest first, we want chronological

  const paymentMethods = transactions.reduce((acc, tx) => {
    const methodStr = tx.paymentMethod === 'Cash' ? AppStrings.cash : AppStrings.qris;
    acc[methodStr] = (acc[methodStr] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(paymentMethods).map(([name, value]) => ({ name, value }));
  const COLORS = ['#4f46e5', '#10b981']; // Indigo for Cash, Emerald for QRIS

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text(AppStrings.salesReport, 14, 22);
    doc.setFontSize(11);
    doc.text(`${AppStrings.generatedOn}: ${format(new Date(), 'dd MMM yyyy HH:mm')}`, 14, 30);

    const tableData = transactions.map(tx => [
      tx.id,
      format(parseISO(tx.date), 'dd MMM yyyy HH:mm'),
      tx.paymentMethod === 'Cash' ? AppStrings.cash : AppStrings.qris,
      formatCurrency(tx.total)
    ]);

    autoTable(doc, {
      startY: 40,
      head: [[AppStrings.transactionId, AppStrings.date, AppStrings.paymentMethod, AppStrings.amount]],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] } // Indigo-600
    });

    doc.save('pos-sales-report.pdf');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto space-y-6"
    >
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">{AppStrings.reportsTitle}</h2>
        <button
          onClick={handleExportPDF}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl hover:bg-slate-50 shadow-sm transition-all"
        >
          <Download size={20} />
          {AppStrings.exportPdf}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 min-h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">{AppStrings.revenueTrend}</h3>
          <div className="flex-1 w-full min-h-[300px]">
            {lineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => formatCurrency(val)} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [formatCurrency(value), AppStrings.revenueTrend]}
                  />
                  <Line type="monotone" dataKey="total" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">{AppStrings.noData}</div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 min-h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">{AppStrings.paymentMethods}</h3>
          <div className="flex-1 w-full min-h-[300px]">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">{AppStrings.noData}</div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
