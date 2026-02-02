import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale"; // Instale: npm install date-fns

export default function PostCard({ post }) {
  // Formatação de data amigável (ex: "há 2 horas")
  const dataRelativa = post.dataCriacao?.seconds 
    ? formatDistanceToNow(new Date(post.dataCriacao.seconds * 1000), { addSuffix: true, locale: ptBR })
    : "recentemente";

  return (
    <div className="bg-white border border-gray-200 rounded-md mb-4 hover:border-gray-300 transition-colors cursor-pointer shadow-sm">
      <Link href={`/post/${post.id}`}>
        <div className="flex">
          {/* Coluna Lateral de Votos (Estilo Reddit) */}
          <div className="w-10 bg-gray-50 p-2 flex flex-col items-center rounded-l-md border-r border-gray-100">
            <button className="text-gray-400 hover:text-blue-600 hover:bg-gray-200 rounded p-1">▲</button>
            <span className="text-sm font-bold text-gray-700 my-1">{post.likes?.length || 0}</span>
            <button className="text-gray-400 hover:text-blue-600 hover:bg-gray-200 rounded p-1">▼</button>
          </div>

          {/* Conteúdo do Post */}
          <div className="p-3 flex-1">
            <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
              <span className="font-bold text-gray-700">u/{post.autorNome}</span>
              <span>•</span>
              <span>{dataRelativa}</span>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 leading-snug mb-2">
              {post.titulo}
            </h3>

            {/* Preview do conteúdo (corta texto longo) */}
            <p className="text-gray-600 text-sm line-clamp-3 mb-3">
              {post.conteudo}
            </p>

            <div className="flex items-center gap-4 text-gray-500 text-xs font-bold">
              <div className="flex items-center gap-1 hover:bg-gray-100 p-1.5 rounded transition">
                <span>💬</span> {post.comentariosCount || 0} Comentários
              </div>
              <div className="flex items-center gap-1 hover:bg-gray-100 p-1.5 rounded transition">
                <span>🔗</span> Compartilhar
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}