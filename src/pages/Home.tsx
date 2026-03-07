import { useEffect, useState } from 'react';
import { getProducts } from '../api/products';
import type { Product } from '../types';
import ProductCard from '../components/ProductCard';
import { Loader2, AlertCircle, TrendingUp, Sparkles } from 'lucide-react';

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
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/50 rounded-xl p-6 flex flex-col items-center text-center max-w-2xl mx-auto my-12">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-lg font-bold text-red-800 dark:text-red-400 mb-2">Erro de Conexão</h2>
        <p className="text-red-600 dark:text-red-300">{error}</p>
        <div className="mt-6 text-sm text-center w-full bg-white dark:bg-gray-800 p-4 rounded-lg border border-red-100 dark:border-gray-700">
          <p className="font-mono text-gray-700 dark:text-gray-300 mb-2">Configure o arquivo <span className="font-bold">.env.local</span> na raiz com:</p>
          <code className="block bg-gray-50 dark:bg-gray-900 p-2 rounded text-left overflow-x-auto text-xs text-gray-800 dark:text-gray-400">
            VITE_SUPABASE_URL=sua_url<br />
            VITE_SUPABASE_ANON_KEY=sua_key
          </code>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 pb-12">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl overflow-hidden mb-12 shadow-2xl">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop')] opacity-20 bg-cover bg-center mix-blend-overlay"></div>
        <div className="relative px-8 py-16 md:py-24 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/20 text-primary-100 font-medium text-sm mb-6 border border-primary-500/30 backdrop-blur-sm">
            <Sparkles className="h-4 w-4" />
            <span>Nova Coleção Tech & Lifestyle</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-6 leading-tight">
            Eleve seu ambiente para <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-primary-600">o próximo nível.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mb-8 font-medium">
            Descubra os melhores equipamentos de tecnologia, acessórios premium e itens essenciais para o seu dia a dia profissional e pessoal.
          </p>
          <button
            onClick={() => window.scrollTo({ top: 500, behavior: 'smooth' })}
            className="bg-primary-600 text-white px-8 py-3.5 rounded-xl font-bold hover:bg-primary-500 transition-colors shadow-lg hover:shadow-primary-500/30"
          >
            Explorar Produtos
          </button>
        </div>
      </div>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight flex items-center gap-2">
            Em Destaque <TrendingUp className="h-6 w-6 text-primary-600 dark:text-primary-500" />
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Nossos produtos mais populares e desejados.</p>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-500 dark:text-gray-400 font-medium">Nenhum produto cadastrado no banco.</p>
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
