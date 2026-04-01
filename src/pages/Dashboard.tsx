import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShoppingBag, Plus, Minus, Trash2, CreditCard } from 'lucide-react';
import { useDebounce } from 'use-debounce';
import { usePosStore, Category } from '../store/usePosStore';
import { CheckoutModal } from '../components/checkout/CheckoutModal';
import { AppStrings } from '../lib/strings';
import { formatCurrency } from '../lib/currency';

export function Dashboard() {
  const { products, cart, addToCart, removeFromCart, updateCartQuantity, clearCart, taxRate } = usePosStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const categories: (Category | 'All')[] = ['All', 'Food', 'Beverage', 'Snack', 'Dessert'];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      {/* Left Side: Product Grid */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Search and Filters */}
        <div className="mb-6 space-y-4 shrink-0">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={AppStrings.searchPlaceholder}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap font-medium transition-all ${
                  selectedCategory === cat 
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200' 
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat === 'All' ? AppStrings.allCategories : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto pr-2 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => addToCart(product)}
                className={`bg-white rounded-2xl p-3 border border-slate-100 shadow-sm cursor-pointer transition-all hover:shadow-md hover:border-indigo-100 group relative overflow-hidden ${product.stock <= 0 ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
              >
                <div className="aspect-square rounded-xl overflow-hidden mb-3 bg-slate-100 relative">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                  {product.stock <= 0 && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                      <span className="bg-white text-slate-800 text-xs font-bold px-3 py-1 rounded-full">{AppStrings.outOfStock}</span>
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-slate-800 text-sm mb-1 truncate">{product.name}</h3>
                <div className="flex justify-between items-center">
                  <span className="text-indigo-600 font-bold">{formatCurrency(product.price)}</span>
                  <span className="text-xs text-slate-400">{product.stock} {AppStrings.stockLeft}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side: Smart Cart */}
      <div className="w-full lg:w-96 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col h-full shrink-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-indigo-600" size={20} />
            <h2 className="font-bold text-slate-800 text-lg">{AppStrings.cartTitle}</h2>
          </div>
          {cart.length > 0 && (
            <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">
              {AppStrings.clearAll}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <AnimatePresence initial={false}>
            {cart.map((item) => (
              <motion.div
                key={item.cartItemId}
                initial={{ opacity: 0, x: 20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, x: -50, height: 0 }}
                className="flex gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-100 group"
              >
                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" referrerPolicy="no-referrer" />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <h4 className="font-medium text-slate-800 text-sm line-clamp-1">{item.name}</h4>
                    <button 
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-600 text-sm">{formatCurrency(item.price * item.quantity)}</span>
                    <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 p-1">
                      <button 
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="w-6 h-6 flex items-center justify-center text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-xs font-semibold w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="w-6 h-6 flex items-center justify-center text-slate-500 hover:bg-slate-100 rounded-md transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <ShoppingBag size={48} className="opacity-20" />
              <p>{AppStrings.cartEmpty}</p>
            </div>
          )}
        </div>

        <div className="p-5 bg-slate-50/80 border-t border-slate-100">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-slate-500">
              <span>{AppStrings.subtotal}</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>{AppStrings.tax} ({(taxRate * 100).toFixed(0)}%)</span>
              <span>{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-slate-800 pt-2 border-t border-slate-200/60">
              <span>{AppStrings.grandTotal}</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(true)}
            disabled={cart.length === 0}
            className="w-full py-3.5 bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm shadow-indigo-200 transition-all flex justify-center items-center gap-2"
          >
            <CreditCard size={20} />
            {AppStrings.charge} {formatCurrency(total)}
          </button>
        </div>
      </div>

      <CheckoutModal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} />
    </div>
  );
}
