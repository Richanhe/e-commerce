import React, { useState } from 'react';
import { useCartStore } from '../store/cartStore';
import { processCheckout } from '../api/orders';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Checkout() {
  const { items, getTotalPrice, clearCart, removeItem } = useCartStore();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;

    if (name === 'cardNumber') {
      // Remove tudo que não é número e limita a 16 dígitos
      value = value.replace(/\D/g, '').substring(0, 16);
      // Insere um espaço a cada 4 números
      value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    } else if (name === 'expiry') {
      // Remove tudo que não é número e limita a 4 dígitos (M/Y)
      value = value.replace(/\D/g, '').substring(0, 4);
      // Coloca a barra depois do mês
      if (value.length >= 3) {
        value = `${value.substring(0, 2)}/${value.substring(2)}`;
      }
    } else if (name === 'cvv') {
      // Remove tudo que não é número e limita a 3 dígitos
      value = value.replace(/\D/g, '').substring(0, 3);
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    setError('');

    try {
      // Fake delay to simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Use the RPC to create the order and decrement stock atomically in Supabase
      await processCheckout(items);

      setSuccess(true);
      clearCart();
      setTimeout(() => navigate('/history'), 3000);
    } catch (err: any) {
      console.error(err);
      
      let errorMessage = 'Erro ao processar checkout. Verifique os dados e tente novamente.';
      
      if (err.message) {
        if (err.message.includes('Insufficient stock for product')) {
          const productIdMatch = err.message.match(/product ([\w-]+)/);
          if (productIdMatch && productIdMatch[1]) {
            const productId = productIdMatch[1];
            const outOfStockProduct = items.find(i => i.product.id === productId)?.product;
            errorMessage = `Atenção: O produto "${outOfStockProduct?.name || 'selecionado'}" não possui mais estoque suficiente e foi removido do seu carrinho.`;
            removeItem(productId);
            toast.error(errorMessage, { duration: 6000 });
          } else {
            errorMessage = 'Um ou mais itens do seu carrinho esgotaram durante o processo.';
            toast.error(errorMessage);
          }
        } else if (err.message.includes('Product') && err.message.includes('not found')) {
           const productIdMatch = err.message.match(/Product ([\w-]+)/);
           if (productIdMatch && productIdMatch[1]) {
             const productId = productIdMatch[1];
             removeItem(productId);
           }
           errorMessage = 'Um produto não está mais disponível no catálogo e foi removido do carrinho.';
           toast.error(errorMessage);
        } else if (err.message.includes('Invalid quantity')) {
           errorMessage = 'Quantidade inválida detectada em um dos produtos do carrinho.';
        } else {
           errorMessage = err.message;
        }
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-in zoom-in duration-500">
        <div className="bg-green-100 dark:bg-green-900/20 p-4 rounded-full mb-6 relative">
          <div className="absolute inset-0 bg-green-400 dark:bg-green-500 rounded-full animate-ping opacity-20"></div>
          <CheckCircle2 className="h-16 w-16 text-green-600 dark:text-green-400 relative z-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Pedido Confirmado!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-center max-w-sm">
          Seu pagamento foi aprovado com sucesso! O pedido será entregue.
        </p>
        <p className="text-sm font-medium text-gray-400 dark:text-gray-500 mb-8">
          Redirecionando para o histórico de pedidos...
        </p>
        <div className="h-1.5 w-48 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 dark:bg-green-400 animate-pulse w-full"></div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Finalizar Compra</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Preencha os dados (fakes) para simular a transação.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:p-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-400 rounded-xl font-medium text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Pagamento</h3>
              <span className="bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400 text-xs font-bold px-2 py-1 rounded-full">Simulator</span>
            </div>

            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Número do Cartão (Qualquer valor serve)</label>
              <input
                type="text"
                name="cardNumber"
                required
                maxLength={19}
                placeholder="0000 0000 0000 0000"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-600"
                value={formData.cardNumber}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Validade</label>
                <input
                  type="text"
                  name="expiry"
                  required
                  maxLength={5}
                  placeholder="MM/AA"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-600"
                  value={formData.expiry}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CVV</label>
                <input
                  type="text"
                  name="cvv"
                  required
                  maxLength={3}
                  placeholder="123"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all placeholder-gray-400 dark:placeholder-gray-600"
                  value={formData.cvv}
                  onChange={handleChange}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-800/30 -mx-6 -mb-6 p-6 mt-8 rounded-b-2xl">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-600 dark:text-gray-400 font-medium">Total a Pagar</span>
              <span className="text-2xl font-extrabold text-primary-600 dark:text-primary-400">
                R$ {getTotalPrice().toFixed(2)}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white flex items-center justify-center gap-2 py-4 px-4 rounded-xl font-bold hover:bg-primary-700 dark:hover:bg-primary-500 active:scale-[0.98] transition-all shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Processando Transação...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-5 w-5" />
                  Finalizar Pedido Seguro
                </>
              )}
            </button>
            <p className="text-center text-xs text-gray-400 dark:text-gray-500 mt-4 flex items-center justify-center gap-1">
              <ShieldCheck className="h-3 w-3" />
              Esta é uma simulação segura. Nenhum valor será cobrado.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
