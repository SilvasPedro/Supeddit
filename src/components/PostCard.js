import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import useAuth from "../hooks/useAuth";
import { deletePost } from "../lib/firestore";

// --- CORREÇÃO AQUI ---
// Nova função de limpeza que remove tags HTML E traduz códigos como &nbsp;
const stripHtml = (html) => {
  if (!html) return "";
  
  // 1. Se estivermos no navegador (cliente), usamos o próprio browser para converter
  if (typeof window !== "undefined") {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || " ";
  }

  // 2. Fallback simples (caso rode no servidor) para não dar erro
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
};

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();
  const isOwner = user && user.uid === post.autorId;

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (confirm("Tem certeza que deseja excluir este post?")) {
      try {
        await deletePost(post.id);
        if (onDelete) onDelete(); 
      } catch (error) {
        console.error("Erro ao excluir:", error);
        alert("Não foi possível excluir o post.");
      }
    }
  };

  const dataRelativa = post.dataCriacao?.seconds 
    ? formatDistanceToNow(new Date(post.dataCriacao.seconds * 1000), { addSuffix: true, locale: ptBR })
    : "recentemente";

  // Extrai a primeira imagem para usar de capa
  const imgMatch = post.conteudo?.match(/<img src="(.*?)"/);
  const thumbnail = imgMatch ? imgMatch[1] : null;

  // Gera o texto limpo para o resumo
  const plainText = stripHtml(post.conteudo);

  return (
    <div className="bg-white border border-gray-200 rounded-lg mb-4 hover:border-gray-300 transition-all shadow-sm relative group overflow-hidden">
      
      <div className="p-4 pb-2 flex items-start justify-between">
        <div className="flex items-center gap-3 w-full">
          <Link href={`/profile/${post.autorId}`} className="flex-shrink-0 cursor-pointer z-10">
            <img 
              src={post.autorFoto || "https://via.placeholder.com/40"} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full object-cover border border-gray-100"
            />
          </Link>
          
          <div className="flex-1 min-w-0">
             <div className="flex items-center flex-wrap gap-x-2">
               <Link href={`/profile/${post.autorId}`} className="font-bold text-gray-900 text-sm hover:underline z-10">
                 {post.autorNome}
               </Link>
               
               <span className="text-gray-300 text-xs">•</span>
               <span className="text-xs text-gray-500">{dataRelativa}</span>
               
               {post.categoria && (
                 <>
                   <span className="text-gray-300 text-xs">•</span>
                   <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                     {post.categoria}
                   </span>
                 </>
               )}
             </div>
             <p className="text-xs text-gray-500 truncate mt-0.5">
               {post.autorCargo || "Colaborador"}
             </p>
          </div>
        </div>

        {isOwner && (
          <button 
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-600 p-1 transition z-20"
            title="Excluir Post"
          >
            🗑️
          </button>
        )}
      </div>

      <Link href={`/post/${post.id}`}>
        <div className="px-4 pb-4 cursor-pointer block">
          
          <h3 className="text-lg font-bold text-gray-900 leading-snug mb-2 group-hover:text-blue-600 transition-colors">
            {post.titulo}
          </h3>
          
          {thumbnail && (
            <div className="mb-3 h-64 w-full bg-gray-100 rounded-lg overflow-hidden border border-gray-100">
               <img 
                 src={thumbnail} 
                 alt="Capa do Post" 
                 className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" 
               />
            </div>
          )}

          <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
            {plainText}
          </p>
        </div>
      </Link>

      <div className="bg-gray-50 px-4 py-2 border-t border-gray-100 flex items-center gap-4 text-xs font-bold text-gray-500">
         <div className="flex items-center gap-1.5 hover:bg-gray-200 p-1.5 rounded transition cursor-default">
            <span>💬</span> 
            <span>{post.comentariosCount || 0} Comentários</span>
         </div>
         <div className="flex items-center gap-1.5 hover:bg-gray-200 p-1.5 rounded transition cursor-default">
            <span>❤️</span> 
            <span>{post.likes?.length || 0} Curtidas</span>
         </div>
      </div>

    </div>
  );
}