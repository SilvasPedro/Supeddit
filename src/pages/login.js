import { loginWithGoogle } from "../lib/auth";
import useAuth from "../hooks/useAuth";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function Login() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redireciona para home se já estiver logado
  useEffect(() => {
    if (user) router.push("/");
  }, [user, router]);

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
      router.push("/");
    } catch (error) {
      alert("Falha ao fazer login. Tente novamente.");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Carregando...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Wiki Interna</h1>
        <p className="text-gray-500 mb-8">Acesse para ver as novidades do departamento.</p>
        
        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2"
        >
          {/* Ícone simples do Google (SVG) */}
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
             <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 1.76-1.77 3.12-3.77 3.12-2.29 0-4.14-1.85-4.14-4.14s1.85-4.14 4.14-4.14c1.06 0 2.02.37 2.76 1.05l2.06-2.06c-1.3-1.21-2.98-1.93-4.82-1.93-4.15 0-7.5 3.35-7.5 7.5s3.35 7.5 7.5 7.5c3.81 0 7.08-2.81 7.08-7.55 0-.67-.06-1.12-.13-1.58z"/>
          </svg>
          Entrar com Google Corporativo
        </button>
      </div>
    </div>
  );
}