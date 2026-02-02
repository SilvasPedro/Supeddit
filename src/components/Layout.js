import { logout } from "../lib/auth";
import useAuth from "../hooks/useAuth";
import Link from "next/link";

export default function Layout({ children }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
      {/* Navbar Fixa */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
             <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
               W
             </div>
             <span className="text-lg font-bold text-gray-800 hidden sm:block">WikiDept</span>
          </Link>

          {user && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 hidden sm:block">Olá, {user.displayName}</span>
              <button 
                onClick={logout}
                className="text-sm font-medium text-blue-600 hover:text-blue-800 border border-blue-600 rounded-full px-4 py-1 hover:bg-blue-50 transition"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}