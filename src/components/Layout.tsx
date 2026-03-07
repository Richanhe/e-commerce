import { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Store, ShieldCheck, LogOut, User as UserIcon, Package, Sun, Moon } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { Toaster } from 'sonner';

export default function Layout() {
  const totalItems = useCartStore((state) => state.getTotalItems());
  const { user, signOut } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2">
              <Store className="h-6 w-6 text-primary-600 dark:text-primary-500" />
              <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">
                E-commerce
              </span>
            </Link>

            <nav className="flex items-center gap-4 sm:gap-6">
              <button
                onClick={toggleTheme}
                className="relative group flex items-center justify-center p-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                aria-label="Alternar tema"
              >
                {theme === 'dark' ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />}
                <span className="absolute top-full mt-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 dark:bg-gray-700 text-white text-[10px] font-bold rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 whitespace-nowrap pointer-events-none translate-y-[-4px] group-hover:translate-y-0 shadow-sm">
                  {theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
                </span>
              </button>
              <Link
                to="/cart"
                className="relative group flex items-center justify-center p-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                aria-label="Carrinho"
              >
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 -mt-1 -mr-1 flex items-center justify-center h-5 w-5 rounded-full bg-primary-600 dark:bg-primary-500 text-white text-xs font-bold ring-2 ring-white dark:ring-gray-900">
                    {totalItems}
                  </span>
                )}
                <span className="absolute top-full mt-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 dark:bg-gray-700 text-white text-[10px] font-bold rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 whitespace-nowrap pointer-events-none translate-y-[-4px] group-hover:translate-y-0 shadow-sm">
                  Carrinho
                </span>
              </Link>

              {user ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="relative group flex items-center justify-center p-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                    aria-expanded={isUserMenuOpen}
                  >
                    <UserIcon className="h-6 w-6" />
                    <span className={`absolute top-full mt-1 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 dark:bg-gray-700 text-white text-[10px] font-bold rounded transition-all duration-200 z-50 whitespace-nowrap pointer-events-none shadow-sm ${isUserMenuOpen ? 'opacity-0 invisible' : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-[-4px] group-hover:translate-y-0'}`}>
                      Conta
                    </span>
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-0.5">Logado como</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {user.email}
                        </p>
                      </div>
                      <div className="p-2 space-y-1">
                        <Link
                          to="/history"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center gap-2 rounded-lg font-medium"
                        >
                          <Package className="h-4 w-4" />
                          Meus Pedidos
                        </Link>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            handleSignOut();
                          }}
                          className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-300 transition-colors flex items-center gap-2 rounded-lg font-medium"
                        >
                          <LogOut className="h-4 w-4" />
                          Sair da conta
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/auth" className="flex dark:hover:text-primary-400 dark:hover:bg-gray-800 items-center gap-2 text-primary-600 dark:text-primary-400 font-bold hover:text-primary-700 dark:hover:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/30 px-4 py-2 rounded-full transition-colors">
                  <UserIcon className="h-6 w-6" />
                  Entrar
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <Toaster position="bottom-right" richColors theme={theme as any} />

      {/* Footer */}
      <footer className="bg-surface-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Store className="h-6 w-6 text-primary-400" />
            <span className="font-bold text-xl">E-commerce</span>
          </div>
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} E-commerce. Ambiente de Avaliação.
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <ShieldCheck className="h-4 w-4 text-green-400" />
            Compra Segura
          </div>
        </div>
      </footer>
    </div>
  );
}
