import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import useAuth from "../hooks/useAuth";
import { getPosts } from "../lib/firestore";
import Layout from "../components/Layout";
import PostCard from "../components/PostCard";
import NewPostModal from "../components/NewPostModal";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fetchingPosts, setFetchingPosts] = useState(true);

  // 1. Proteção de Rota
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // 2. Buscar Posts
  const fetchFeed = async () => {
    setFetchingPosts(true);
    try {
      const data = await getPosts();
      setPosts(data);
    } catch (error) {
      console.error("Erro ao carregar feed:", error);
    } finally {
      setFetchingPosts(false);
    }
  };

  useEffect(() => {
    if (user) fetchFeed();
  }, [user]);

  if (loading) return null; // Ou um spinner de tela cheia

  return (
    <Layout>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Coluna Principal (Feed) */}
        <div className="md:col-span-2">
          
          {/* Barra "Criar Post" (Trigger do Modal) */}
          <div className="bg-white p-3 mb-4 rounded border border-gray-200 flex items-center gap-3 shadow-sm">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Avatar" className="w-9 h-9 rounded-full bg-gray-200" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold">
                {user?.email?.[0].toUpperCase()}
              </div>
            )}
            <input 
              type="text" 
              placeholder="Criar post" 
              className="bg-gray-100 hover:bg-white border border-gray-100 hover:border-blue-500 rounded flex-1 px-4 py-2 text-sm transition cursor-pointer"
              onClick={() => setIsModalOpen(true)}
              readOnly
            />
            <button onClick={() => setIsModalOpen(true)} className="text-gray-400 hover:bg-gray-100 p-2 rounded">🖼️</button>
            <button onClick={() => setIsModalOpen(true)} className="text-gray-400 hover:bg-gray-100 p-2 rounded">🔗</button>
          </div>

          {/* Lista de Posts */}
          {fetchingPosts ? (
             <div className="text-center py-10 text-gray-500">Atualizando feed...</div>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          ) : (
            <div className="text-center py-10 bg-white rounded border border-gray-200">
              <p className="text-gray-500">Nenhum post ainda. Seja o primeiro!</p>
            </div>
          )}
        </div>

        {/* Coluna Lateral (Info da Empresa/Dept) */}
        <div className="hidden md:block">
          <div className="bg-white border border-gray-200 rounded p-4 shadow-sm sticky top-20">
            <div className="bg-blue-600 h-10 -mx-4 -mt-4 mb-4 rounded-t"></div>
            <h2 className="font-bold text-gray-800 text-lg flex items-center gap-2">
               Sobre o WikiDept
            </h2>
            <p className="text-sm text-gray-600 mt-2 mb-4">
              O espaço oficial para compartilhar conhecimento, atualizações e documentação do nosso departamento.
            </p>
            <div className="border-t border-gray-200 pt-3 flex flex-col gap-2">
               <div className="text-xs font-bold text-gray-500">MEMBROS</div>
               <div className="text-sm text-gray-800">120 Online</div>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-full transition"
            >
              Criar Post
            </button>
          </div>
        </div>

      </div>

      {/* Modal de Criação */}
      <NewPostModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        user={user}
        onSuccess={fetchFeed}
      />
    </Layout>
  );
}