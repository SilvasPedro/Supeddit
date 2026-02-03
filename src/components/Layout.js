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
              <Link href={`/profile/${user.uid}`} className="flex items-center gap-2 hover:bg-gray-100 rounded-full py-1 px-3 transition">
                {/* Se tiver foto usa ela, senão usa inicial */}
                {user.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-6 h-6 rounded-full" />
                ) : (
                  <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                    {user.displayName?.[0]}
                  </div>
                )}
                <span className="text-sm font-medium text-gray-700 hidden sm:block">
                  {user.displayName}
                </span>
              </Link>

              <button onClick={logout} className="...">Sair</button>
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