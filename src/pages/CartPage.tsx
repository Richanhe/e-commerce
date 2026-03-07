import { useCartStore } from '../store/cartStore';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { getProductImageUrl } from '../utils/imageUrl';

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCartStore();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 min-h-[50vh]">
        <div className="bg-primary-50 dark:bg-primary-900/20 p-6 rounded-full text-primary-600 dark:text-primary-400 mb-6">
          <ShoppingBag className="h-12 w-12" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Seu carrinho está vazio</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm text-center">
          Parece que você ainda não adicionou nenhum produto ao carrinho.
        </p>
        <Link
          to="/"
          className="bg-primary-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-primary-700 dark:hover:bg-primary-500 transition-colors shadow-sm"
        >
          Voltar às Compras
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Carrinho de Compras</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Revise seus itens antes de finalizar.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div key={item.product.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 flex items-center gap-4 sm:gap-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="h-24 w-24 flex-shrink-0 bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden hidden sm:block">
                {item.product.image_url ? (
                  <img src={getProductImageUrl(item.product.image_url)} alt={item.product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gray-100 dark:bg-gray-800" />
                )}
              </div>
              
              <div className="flex-grow min-w-0">
                <Link to="/" className="font-bold text-lg text-gray-900 dark:text-gray-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1">
                  {item.product.name}
                </Link>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">R$ {item.product.price.toFixed(2)} unit.</div>
                
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center bg-gray-50 dark:bg-gray-900/50 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-1 hover:bg-white dark:hover:bg-gray-800 rounded text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:shadow-sm"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center font-medium text-sm dark:text-gray-300">{item.quantity}</span>
                    <button
                      onClick={() => {
                        if (item.quantity < item.product.stock) {
                          updateQuantity(item.product.id, item.quantity + 1)
                        }
                      }}
                      disabled={item.quantity >= item.product.stock}
                      className="p-1 hover:bg-white dark:hover:bg-gray-800 rounded text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 hover:shadow-sm disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  
                  <button
                    onClick={() => removeItem(item.product.id)}
                    className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors p-2"
                    title="Remover produto"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              <div className="text-right">
                <div className="font-bold text-lg text-gray-900 dark:text-gray-100">
                  R$ {(item.quantity * item.product.price).toFixed(2)}
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-transparent dark:border-gray-800">
            <button
              onClick={clearCart}
              className="text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:underline px-2 py-1 flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Esvaziar carrinho
            </button>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sticky top-24">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Resumo do Pedido</h3>
            
            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300 mb-6 font-medium">
              <div className="flex justify-between">
                <span>Subtotal ({items.reduce((acc, curr) => acc + curr.quantity, 0)} itens)</span>
                <span>R$ {getTotalPrice().toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Frete</span>
                <span className="text-green-600 dark:text-green-400 font-bold">Grátis</span>
              </div>
              <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <span className="text-base text-gray-900 dark:text-white font-bold">Total</span>
                <span className="text-2xl font-extrabold text-primary-600 dark:text-primary-400">
                  R$ {getTotalPrice().toFixed(2)}
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-primary-600 text-white flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold hover:bg-primary-700 dark:hover:bg-primary-500 active:scale-[0.98] transition-all shadow-sm"
            >
              Ir para Checkout
              <ArrowRight className="h-5 w-5" />
            </button>
            <div className="mt-4 text-center">
              <Link to="/" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 hover:underline">
                Continuar comprando
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
