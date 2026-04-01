import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Category = 'Food' | 'Beverage' | 'Snack' | 'Dessert';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  image: string;
  stock: number;
}

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
}

export interface Transaction {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'Cash' | 'QRIS';
  amountPaid?: number;
}

interface PosState {
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
  taxRate: number;
  
  // Product CRUD
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Cart Logic
  addToCart: (product: Product) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  
  // Checkout
  checkout: (paymentMethod: 'Cash' | 'QRIS', amountPaid?: number) => Transaction;
}

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Artisan Burger', category: 'Food', price: 45000, image: 'https://picsum.photos/seed/burger/200', stock: 50 },
  { id: '2', name: 'Craft Cola', category: 'Beverage', price: 15000, image: 'https://picsum.photos/seed/cola/200', stock: 100 },
  { id: '3', name: 'Truffle Fries', category: 'Snack', price: 25000, image: 'https://picsum.photos/seed/fries/200', stock: 40 },
  { id: '4', name: 'Matcha Latte', category: 'Beverage', price: 28000, image: 'https://picsum.photos/seed/matcha/200', stock: 30 },
  { id: '5', name: 'Cheesecake', category: 'Dessert', price: 35000, image: 'https://picsum.photos/seed/cake/200', stock: 15 },
];

export const usePosStore = create<PosState>()(
  persist(
    (set, get) => ({
      products: INITIAL_PRODUCTS,
      cart: [],
      transactions: [],
      taxRate: 0.10, // 10% tax

      addProduct: (product) => set((state) => ({
        products: [...state.products, { ...product, id: Math.random().toString(36).substr(2, 9) }]
      })),

      updateProduct: (id, updatedFields) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...updatedFields } : p)
      })),

      deleteProduct: (id) => set((state) => ({
        products: state.products.filter(p => p.id !== id),
        // Also remove from cart if deleted
        cart: state.cart.filter(c => c.id !== id)
      })),

      addToCart: (product) => set((state) => {
        if (product.stock <= 0) return state; // Prevent adding if out of stock
        
        const existingItem = state.cart.find(item => item.id === product.id);
        if (existingItem) {
          if (existingItem.quantity >= product.stock) return state; // Prevent exceeding stock
          return {
            cart: state.cart.map(item => 
              item.id === product.id 
                ? { ...item, quantity: item.quantity + 1 }
                : item
            )
          };
        }
        
        return {
          cart: [...state.cart, { ...product, cartItemId: Math.random().toString(36).substr(2, 9), quantity: 1 }]
        };
      }),

      removeFromCart: (cartItemId) => set((state) => ({
        cart: state.cart.filter(item => item.cartItemId !== cartItemId)
      })),

      updateCartQuantity: (cartItemId, quantity) => set((state) => {
        if (quantity <= 0) {
          return { cart: state.cart.filter(item => item.cartItemId !== cartItemId) };
        }
        return {
          cart: state.cart.map(item => {
            if (item.cartItemId === cartItemId) {
              // Ensure we don't exceed stock
              const product = state.products.find(p => p.id === item.id);
              const maxStock = product?.stock || 0;
              return { ...item, quantity: Math.min(quantity, maxStock) };
            }
            return item;
          })
        };
      }),

      clearCart: () => set({ cart: [] }),

      checkout: (paymentMethod, amountPaid) => {
        const state = get();
        if (state.cart.length === 0) throw new Error("Cart is empty");

        const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * state.taxRate;
        const total = subtotal + tax;

        const transaction: Transaction = {
          id: `TRX-${Math.floor(10000 + Math.random() * 90000)}`,
          date: new Date().toISOString(),
          items: [...state.cart],
          subtotal,
          tax,
          total,
          paymentMethod,
          amountPaid
        };

        // Deduct stock
        const updatedProducts = state.products.map(p => {
          const cartItem = state.cart.find(c => c.id === p.id);
          if (cartItem) {
            return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
          }
          return p;
        });

        set({
          transactions: [transaction, ...state.transactions],
          products: updatedProducts,
          cart: [] // Clear cart after successful checkout
        });

        return transaction;
      }
    }),
    {
      name: 'pos-storage',
    }
  )
);
