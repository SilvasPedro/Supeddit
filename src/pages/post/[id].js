import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import useAuth from "../../hooks/useAuth";
import Layout from "../../components/Layout";
import { getPost, getComments, addComment, toggleLike, getUserProfile, deleteComment, updateComment } from "../../lib/firestore";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";

export default function PostDetail() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { id } = router.query;

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [sendingComment, setSendingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");



  // Carrega Post e Comentários
  const loadData = async () => {
    if (!id) return;
    try {
      const postData = await getPost(id);
      const commentsData = await getComments(id);
      setPost(postData);
      setComments(commentsData);
    } catch (error) {
      console.error("Erro ao carregar post:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  // Função para Deletar
  const handleDeleteComment = async (commentId) => {
    if (!confirm("Tem certeza que deseja excluir este comentário?")) return;
    try {
      await deleteComment(post.id, commentId);
      loadData(); // Atualiza a lista
    } catch (error) {
      console.error(error);
      alert("Erro ao excluir comentário.");
    }
  };

  // Função para Iniciar a Edição
  const startEditing = (comment) => {
    setEditingCommentId(comment.id);
    setEditText(comment.texto);
  };

  // Função para Salvar a Edição
  const handleUpdateComment = async (commentId) => {
    if (!editText.trim()) return;
    try {
      await updateComment(post.id, commentId, editText);
      setEditingCommentId(null); // Sai do modo edição
      loadData();
    } catch (error) {
      console.error(error);
      alert("Erro ao atualizar comentário.");
    }
  };

  // Função de Like
  const handleLike = async () => {
    if (!user) return alert("Faça login para curtir.");

    // UI Otimista (atualiza na tela antes do banco)
    const isLiked = post.likes?.includes(user.uid);
    const newLikes = isLiked
      ? post.likes.filter(uid => uid !== user.uid)
      : [...(post.likes || []), user.uid];

    setPost({ ...post, likes: newLikes }); // Atualiza tela

    try {
      await toggleLike(post.id, user.uid, isLiked);
    } catch (error) {
      console.error("Erro no like:", error);
      loadData(); // Reverte em caso de erro
    }
  };

  // Função de Comentar
  // Função de Comentar (Corrigida)
  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!user) return alert("Faça login para comentar.");

    setSendingComment(true);
    try {
      // 1. Busca o perfil completo do usuário no Firestore para pegar o cargo
      const userProfile = await getUserProfile(user.uid);
      const cargoReal = userProfile?.cargo || "Colaborador"; // Usa "Colaborador" só se não achar nada

      // 2. Monta os dados do autor com o cargo correto
      const userInfo = {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        cargo: cargoReal
      };

      await addComment(post.id, userInfo, newComment);
      setNewComment("");
      loadData(); // Recarrega a lista para mostrar o novo comentário
    } catch (error) {
      console.error(error);
      alert("Erro ao enviar comentário.");
    } finally {
      setSendingComment(false);
    }
  };

  if (loading || authLoading) return <div className="text-center py-20">Carregando...</div>;
  if (!post) return <div className="text-center py-20">Post não encontrado.</div>;

  const isLiked = user && post.likes?.includes(user.uid);
  const dataPost = post.dataCriacao?.seconds
    ? formatDistanceToNow(new Date(post.dataCriacao.seconds * 1000), { addSuffix: true, locale: ptBR })
    : "";

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">

        {/* Botão Voltar */}
        <button onClick={() => router.back()} className="mb-4 text-gray-500 hover:text-blue-600 flex items-center gap-1 text-sm font-medium">
          ← Voltar para o feed
        </button>

        {/* --- CONTEÚDO DO POST --- */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-6">
          {/* Header do Post */}
          <div className="p-6 pb-4 border-b border-gray-100 flex items-start gap-4">
            <Link href={`/profile/${post.autorId}`}>
              <img
                src={post.autorFoto || "https://via.placeholder.com/50"}
                alt="Avatar"
                className="w-12 h-12 rounded-full object-cover cursor-pointer hover:opacity-90"
              />
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-1">
                {post.titulo}
              </h1>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="font-semibold text-blue-600">
                  {post.autorNome}
                </span>
                {post.autorCargo && <span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{post.autorCargo}</span>}
                <span>• {dataPost}</span>
                {post.categoria && <span className="text-gray-400">em {post.categoria}</span>}
              </div>
            </div>
          </div>

          {/* Corpo do Texto */}
          <div
            className="p-8 text-gray-800 leading-relaxed text-lg post-content"
            dangerouslySetInnerHTML={{ __html: post.conteudo }}
          />

          {/* Barra de Ações (Like) */}
          <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center gap-6">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition font-bold text-sm ${isLiked
                ? "bg-red-100 text-red-600"
                : "hover:bg-gray-200 text-gray-500"
                }`}
            >
              {isLiked ? "❤️ Curtido" : "🤍 Curtir"}
              <span>{post.likes?.length || 0}</span>
            </button>
            <div className="text-gray-500 text-sm font-medium">
              💬 {comments.length} Comentários
            </div>
          </div>
        </div>

        {/* --- ÁREA DE COMENTÁRIOS --- */}
        <div className="bg-gray-100 rounded-lg p-1">
          <h3 className="text-lg font-bold text-gray-700 mb-4 px-2">Comentários</h3>

          {/* Input de Novo Comentário */}
          <form onSubmit={handleComment} className="mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <textarea
              className="w-full p-3 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none resize-none text-sm"
              rows="3"
              placeholder="Adicione um comentário construtivo..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              required
            ></textarea>
            <div className="flex justify-end mt-2">
              <button
                type="submit"
                disabled={sendingComment}
                className="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {sendingComment ? "Enviando..." : "Comentar"}
              </button>
            </div>
          </form>

          {/* Lista de Comentários */}
          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment) => {
                // Verifica se o usuário logado é o dono deste comentário
                const isAuthor = user && user.uid === comment.autorId;
                // Verifica se este comentário específico está sendo editado
                const isEditing = editingCommentId === comment.id;

                return (
                  <div key={comment.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex gap-3">
                    <Link href={`/profile/${comment.autorId}`}>
                      <img
                        src={comment.autorFoto || "https://via.placeholder.com/40"}
                        alt="Avatar"
                        className="w-10 h-10 rounded-full object-cover cursor-pointer"
                      />
                    </Link>

                    <div className="flex-1">
                      {/* Cabeçalho: Nome/Cargo à esquerda, Data/Botões à direita */}
                      <div className="flex items-start justify-between mb-2">

                        {/* Bloco Nome e Subtítulo (Cargo) */}
                        <div className="flex flex-col">
                          <span className="font-bold text-sm text-gray-900 leading-tight">
                            {comment.autorNome}
                          </span>
                          {comment.autorCargo && (
                            <span className="text-xs text-gray-500 font-normal mt-0.5">
                              {comment.autorCargo}
                            </span>
                          )}
                        </div>

                        {/* Bloco Data e Ações */}
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {comment.dataCriacao?.seconds && formatDistanceToNow(new Date(comment.dataCriacao.seconds * 1000), { locale: ptBR })}
                          </span>

                          {!isEditing && isAuthor && (
                            <div className="flex gap-1 ml-2 border-l border-gray-200 pl-2">
                              <button
                                onClick={() => startEditing(comment)}
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium transition"
                              >
                                Editar
                              </button>
                              <button
                                onClick={() => handleDeleteComment(comment.id)}
                                className="text-xs text-red-500 hover:text-red-700 font-medium transition"
                              >
                                Excluir
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Conteúdo do Comentário ou Editor */}
                      {isEditing ? (
                        <div className="mt-2">
                          <textarea
                            className="w-full p-2 border border-gray-300 rounded text-sm focus:border-blue-500 outline-none resize-none bg-gray-50 focus:bg-white transition"
                            rows="2"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                          />
                          <div className="flex justify-end gap-2 mt-2">
                            <button
                              onClick={() => setEditingCommentId(null)}
                              className="text-xs font-bold text-gray-500 hover:bg-gray-200 px-3 py-1.5 rounded transition"
                            >
                              Cancelar
                            </button>
                            <button
                              onClick={() => handleUpdateComment(comment.id)}
                              className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded transition shadow-sm"
                            >
                              Salvar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                          {comment.texto}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-gray-500 py-4">Seja o primeiro a comentar!</p>
            )}
          </div>
        </div>

      </div>
    </Layout>
  );
}