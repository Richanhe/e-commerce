import { useEffect, useState } from 'react';
import { getProducts } from '../api/products';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Loader2, AlertCircle } from 'lucide-react';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError('Não foi possível carregar os produtos do Supabase. Verifique suas credenciais no .env.local');
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-primary-500 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Carregando catálogo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex flex-col items-center text-center max-w-2xl mx-auto my-12">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-lg font-bold text-red-800 mb-2">Erro de Conexão</h2>
        <p className="text-red-600">{error}</p>
        <div className="mt-6 text-sm text-center w-full bg-white p-4 rounded-lg border border-red-100">
          <p className="font-mono text-gray-700 mb-2">Configure o arquivo <span className="font-bold">.env.local</span> na raiz com:</p>
          <code className="block bg-gray-50 p-2 rounded text-left overflow-x-auto text-xs text-gray-800">
            VITE_SUPABASE_URL=sua_url<br/>
            VITE_SUPABASE_ANON_KEY=sua_key
          </code>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Novidades em Tech</h1>
        <p className="text-gray-500 mt-2">Escolha os melhores produtos com o melhor preço.</p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <p className="text-gray-500 font-medium">Nenhum produto cadastrado no banco.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
