import type { Product } from '../types';
import { useCartStore } from '../store/cartStore';
import { ShoppingCart } from 'lucide-react';
import { getProductImageUrl } from '../utils/imageUrl';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);

  const cartItem = cartItems.find((item) => item.product.id === product.id);
  const currentQuantity = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0 || currentQuantity >= product.stock;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md dark:hover:shadow-gray-900/50 transition-shadow group flex flex-col">
      <div className="relative h-48 overflow-hidden bg-gray-50 dark:bg-gray-900">
        {product.image_url ? (
          <img
            src={getProductImageUrl(product.image_url)}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-600">
            Sem Imagem
          </div>
        )}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="absolute top-2 left-2 bg-orange-100 text-orange-800 text-xs font-bold px-2 py-1 rounded-full">
            Restam {product.stock}
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute top-2 left-2 bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full">
            Esgotado
          </div>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 line-clamp-2">{product.name}</h3>
          <span className="font-bold text-primary-600 dark:text-primary-400 whitespace-nowrap ml-3">
            R$ {product.price.toFixed(2)}
          </span>
        </div>
        
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2 flex-grow">
          {product.description}
        </p>

        <button
          onClick={() => {
            addItem(product);
            toast.success(`${product.name} adicionado ao carrinho!`);
          }}
          disabled={isOutOfStock}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium transition-all
            ${
              isOutOfStock
                ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : 'bg-primary-50 dark:bg-primary-600 text-primary-700 dark:text-white hover:bg-primary-600 dark:hover:bg-primary-500 hover:text-white dark:hover:text-white active:scale-[0.98]'
            }
          `}
        >
          <ShoppingCart className="h-4 w-4" />
          {isOutOfStock ? 'Sem Estoque' : 'Adicionar ao Carrinho'}
        </button>
      </div>
    </div>
  );
}
