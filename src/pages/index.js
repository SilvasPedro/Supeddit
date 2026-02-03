import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import useAuth from "../hooks/useAuth";
import { getPosts, getCategories } from "../lib/firestore"; // Importar getCategories
import Layout from "../components/Layout";
import PostCard from "../components/PostCard";
import NewPostModal from "../components/NewPostModal";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]); // <--- Estado das Categorias
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const loadData = async () => {
    setFetching(true);
    try {
      // Buscamos Posts e Categorias em paralelo
      const [postsData, catsData] = await Promise.all([
        getPosts(),
        getCategories()
      ]);
      setPosts(postsData);
      setCategories(catsData);
    } catch (error) {
      console.error(error);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  if (loading) return null;

  return (
    <Layout>
      {/* Grid alterado para 4 colunas no total para acomodar 3 seções */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        
        {/* 1. Menu Lateral Esquerdo (Categorias) */}
        <div className="hidden md:block col-span-1">
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm sticky top-20">
            <h3 className="font-bold text-gray-500 text-xs uppercase mb-3 tracking-wider">Feeds</h3>
            <ul className="space-y-1">
              <li>
                <button className="w-full text-left px-3 py-2 bg-blue-50 text-blue-700 font-bold rounded-md">
                  🏠 Todos os Posts
                </button>
              </li>
              {/* Lista Dinâmica de Categorias */}
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button className="w-full text-left px-3 py-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-md transition font-medium">
                    # {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 2. Coluna Central (Feed) - Ocupa 2 espaços */}
        <div className="col-span-1 md:col-span-2">
          {/* Input Falso / Criar Post */}
          <div className="bg-white p-3 mb-4 rounded border border-gray-200 flex items-center gap-3 shadow-sm">
             {/* ... (código do avatar igual ao anterior) ... */}
             <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600">
                {user?.displayName?.[0]}
             </div>
             <input 
               type="text" 
               placeholder="Criar post" 
               className="bg-gray-100 hover:bg-white border border-gray-100 hover:border-blue-500 rounded flex-1 px-4 py-2 text-sm transition cursor-pointer"
               onClick={() => setIsModalOpen(true)}
               readOnly
             />
          </div>

          {fetching ? (
             <div className="text-center py-10 text-gray-500">Carregando...</div>
          ) : posts.length > 0 ? (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onDelete={loadData} />
            ))
          ) : (
            <p className="text-center text-gray-500 py-10">Nenhum post encontrado.</p>
          )}
        </div>

        {/* 3. Coluna Direita (Info) - Ocupa 1 espaço */}
        <div className="hidden md:block col-span-1">
          <div className="bg-white border border-gray-200 rounded p-4 shadow-sm sticky top-20">
            <div className="bg-blue-600 h-8 -mx-4 -mt-4 mb-4 rounded-t"></div>
            <h2 className="font-bold text-gray-800">Sobre</h2>
            <p className="text-xs text-gray-500 mt-2">
              Wiki interna do departamento. Compartilhe conhecimento e atualizações.
            </p>
            <div className="mt-4 pt-4 border-t border-gray-100">
               <button onClick={() => setIsModalOpen(true)} className="w-full bg-blue-600 text-white font-bold py-2 rounded-full text-sm">
                 Criar Post
               </button>
            </div>
          </div>
        </div>

      </div>

      <NewPostModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        user={user}
        onSuccess={loadData} // Recarrega categorias e posts ao criar
      />
    </Layout>
  );
}