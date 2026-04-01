import { Transaction } from '../../store/usePosStore';
import { format } from 'date-fns';
import { AppStrings } from '../../lib/strings';
import { formatCurrency } from '../../lib/currency';

interface Props {
  transaction: Transaction;
}

export function Receipt({ transaction }: Props) {
  return (
    <div className="w-[80mm] mx-auto bg-white text-black p-4 font-mono text-sm">
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold mb-1">POS Pro Flagship</h1>
        <p className="text-xs">123 Commerce Street</p>
        <p className="text-xs">Tech City, TC 12345</p>
        <p className="text-xs mt-2">{format(new Date(transaction.date), 'MMM dd, yyyy HH:mm')}</p>
        <p className="text-xs">{AppStrings.receiptTitle}: {transaction.id}</p>
      </div>

      <div className="border-t border-b border-black border-dashed py-3 mb-3">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-left">
              <th className="pb-2 font-normal">{AppStrings.item}</th>
              <th className="pb-2 font-normal text-right">{AppStrings.qty}</th>
              <th className="pb-2 font-normal text-right">{AppStrings.price}</th>
            </tr>
          </thead>
          <tbody>
            {transaction.items.map((item) => (
              <tr key={item.cartItemId}>
                <td className="py-1 pr-2">{item.name}</td>
                <td className="py-1 text-right">{item.quantity}</td>
                <td className="py-1 text-right">{formatCurrency(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-1 text-xs mb-4">
        <div className="flex justify-between">
          <span>{AppStrings.subtotal}</span>
          <span>{formatCurrency(transaction.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>{AppStrings.tax}</span>
          <span>{formatCurrency(transaction.tax)}</span>
        </div>
        <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t border-black border-dashed">
          <span>{AppStrings.grandTotal}</span>
          <span>{formatCurrency(transaction.total)}</span>
        </div>
      </div>

      <div className="space-y-1 text-xs mb-6">
        <div className="flex justify-between">
          <span>{AppStrings.paymentMethod}</span>
          <span>{transaction.paymentMethod === 'Cash' ? AppStrings.cash : AppStrings.qris}</span>
        </div>
        {transaction.paymentMethod === 'Cash' && transaction.amountPaid && (
          <>
            <div className="flex justify-between">
              <span>{AppStrings.amountPaid}</span>
              <span>{formatCurrency(transaction.amountPaid)}</span>
            </div>
            <div className="flex justify-between">
              <span>{AppStrings.changeDue}</span>
              <span>{formatCurrency(transaction.amountPaid - transaction.total)}</span>
            </div>
          </>
        )}
      </div>

      <div className="text-center text-xs space-y-1">
        <p>{AppStrings.thankYou}</p>
        <p>{AppStrings.comeAgain}</p>
      </div>
      
      {/* Print styles to ensure it only shows when printing and hides everything else */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:block, .print\\:block * {
            visibility: visible;
          }
          .print\\:block {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            margin: 0;
            size: 80mm auto;
          }
        }
      `}</style>
    </div>
  );
}
