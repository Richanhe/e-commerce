import { useEffect, useState } from 'react';
import { getOrderHistory } from '../api/orders';
import type { Order } from '../types';
import { Package, Clock, Loader2 } from 'lucide-react';
import { getProductImageUrl } from '../utils/imageUrl';

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await getOrderHistory();
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary-500 animate-spin mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Carregando histórico...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm min-h-[50vh]">
        <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-full text-gray-400 dark:text-gray-500 mb-6">
          <Package className="h-12 w-12" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Nenhum Pedido Encontrado</h2>
        <p className="text-gray-500 dark:text-gray-400">Você ainda não realizou nenhuma compra conosco.</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Meus Pedidos</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">Acompanhe seu histórico de compras recentes.</p>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md dark:hover:shadow-gray-900/50 transition-shadow">
            <div className="bg-gray-50/50 dark:bg-gray-900/30 px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Pedido #{order.id.slice(0, 8)}</div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 font-medium">
                  <Clock className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                  {new Date(order.created_at).toLocaleDateString('pt-BR', {
                    day: '2-digit', month: 'long', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">Total da Compra</div>
                  <div className="font-bold text-primary-600 dark:text-primary-400">R$ {order.total_amount.toFixed(2)}</div>
                </div>
                <div className="h-10 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>
                <div className="hidden sm:block">
                  <span className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-3 py-1.5 rounded-full border border-green-100 dark:border-green-800/50">
                    Aprovado
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                {order.order_items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 border-b border-gray-50 dark:border-gray-700/50 pb-4 last:border-0 last:pb-0">
                    <div className="h-16 w-16 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700 overflow-hidden flex-shrink-0">
                      {item.product?.image_url ? (
                        <img src={getProductImageUrl(item.product.image_url)} alt={item.product?.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full bg-gray-100 dark:bg-gray-800"></div>
                      )}
                    </div>
                    <div className="flex-grow min-w-0">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 line-clamp-1">{item.product?.name || 'Produto Desconhecido'}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Qtd: {item.quantity}</p>
                    </div>
                    <div className="text-right font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">
                      R$ {(item.quantity * item.unit_price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
