import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, X, Printer } from 'lucide-react';
import { usePosStore, Transaction } from '../../store/usePosStore';
import { PrinterService } from '../../lib/printer';
import { Receipt } from './Receipt';
import { AppStrings } from '../../lib/strings';
import { formatCurrency } from '../../lib/currency';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function CheckoutModal({ isOpen, onClose }: Props) {
  const { cart, taxRate, checkout } = usePosStore();
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'QRIS'>('Cash');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  const quickAmounts = [
    { label: AppStrings.exactAmount, value: total },
    { label: formatCurrency(50000), value: 50000 },
    { label: formatCurrency(100000), value: 100000 },
  ];

  const handleCheckout = async () => {
    if (paymentMethod === 'Cash' && amountPaid < total) {
      alert(AppStrings.insufficientAmount);
      return;
    }

    try {
      const tx = checkout(paymentMethod, paymentMethod === 'Cash' ? amountPaid : total);
      setCompletedTx(tx);
      setIsSuccess(true);
      
      // Auto print receipt
      await PrinterService.printReceipt(tx);
    } catch (error) {
      console.error(error);
      alert(AppStrings.checkoutFailed);
    }
  };

  const handleClose = () => {
    setIsSuccess(false);
    setCompletedTx(null);
    setAmountPaid(0);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: '100%' }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {isSuccess && completedTx ? (
          <div className="p-8 flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', bounce: 0.5 }}
              className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-6"
            >
              <CheckCircle2 size={48} />
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">{AppStrings.paymentSuccess}</h2>
            <p className="text-slate-500 mb-8">{AppStrings.transactionCompleted} #{completedTx.id}</p>
            
            <div className="flex gap-3 w-full">
              <button
                onClick={() => PrinterService.printReceipt(completedTx)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-colors"
              >
                <Printer size={20} />
                {AppStrings.reprint}
              </button>
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-sm transition-colors"
              >
                {AppStrings.done}
              </button>
            </div>

            {/* Hidden printable receipt */}
            <div className="hidden print:block absolute inset-0 bg-white z-[100]">
              <Receipt transaction={completedTx} />
            </div>
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <h3 className="text-lg font-bold text-slate-800">{AppStrings.checkoutTitle}</h3>
              <button onClick={onClose} className="p-2 -mr-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              <div className="bg-slate-50 rounded-2xl p-4 mb-6">
                <div className="flex justify-between text-sm text-slate-500 mb-2">
                  <span>{AppStrings.subtotal}</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500 mb-3 pb-3 border-b border-slate-200/60">
                  <span>{AppStrings.tax} ({(taxRate * 100).toFixed(0)}%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-slate-600 font-medium">{AppStrings.grandTotal}</span>
                  <span className="text-3xl font-bold text-indigo-600">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
                <button
                  onClick={() => setPaymentMethod('Cash')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${paymentMethod === 'Cash' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {AppStrings.cash}
                </button>
                <button
                  onClick={() => setPaymentMethod('QRIS')}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${paymentMethod === 'QRIS' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {AppStrings.qris}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {paymentMethod === 'Cash' ? (
                  <motion.div
                    key="cash"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">{AppStrings.amountReceived}</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">Rp</span>
                        <input
                          type="number"
                          value={amountPaid || ''}
                          onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                          className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none text-lg font-medium transition-all"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {quickAmounts.map((amt) => (
                        <button
                          key={amt.label}
                          onClick={() => setAmountPaid(amt.value)}
                          className="py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-100 hover:border-slate-300 transition-all"
                        >
                          {amt.label}
                        </button>
                      ))}
                    </div>
                    {amountPaid >= total && (
                      <div className="p-4 bg-emerald-50 rounded-xl flex justify-between items-center border border-emerald-100">
                        <span className="text-emerald-700 font-medium">{AppStrings.changeDue}</span>
                        <span className="text-xl font-bold text-emerald-600">{formatCurrency(amountPaid - total)}</span>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="qris"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex flex-col items-center justify-center py-4"
                  >
                    <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4">
                      <QRCodeSVG value={`pos-payment-${total}`} size={200} />
                    </div>
                    <p className="text-slate-500 text-sm text-center">{AppStrings.scanQris}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="p-6 border-t border-slate-100 bg-white sticky bottom-0 z-10">
              <button
                onClick={handleCheckout}
                disabled={paymentMethod === 'Cash' && amountPaid < total}
                className="w-full py-4 bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-bold text-lg rounded-xl shadow-sm shadow-indigo-200 transition-all flex justify-center items-center gap-2"
              >
                {AppStrings.confirmPayment}
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
