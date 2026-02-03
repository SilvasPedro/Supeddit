import { useState } from "react";
import { createPost } from "../lib/firestore";
import RichTextEditor from "./RichTextEditor";

export default function NewPostModal({ isOpen, onClose, user, onSuccess }) {
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [categoria, setCategoria] = useState(""); // <--- Novo Estado
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

const handleSubmit = async (e) => {
    e.preventDefault();
    // Validação simples para impedir post vazio (o Quill deixa tags vazias como <p><br></p>)
    if (conteudo.replace(/<(.|\n)*?>/g, '').trim().length === 0 && !conteudo.includes("<img")) {
       return alert("Escreva algum conteúdo.");
    }

    setLoading(true);
    try {
      await createPost(titulo, conteudo, categoria, user);
      setTitulo("");
      setConteudo("");
      setCategoria("");
      onSuccess();
      onClose();
    } catch (error) {
      alert("Erro ao criar post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">Nova Publicação</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 flex flex-col gap-4 overflow-y-auto">
          {/* Inputs de Título e Categoria (Iguais) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div className="md:col-span-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Categoria</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded focus:border-blue-500 outline-none"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  placeholder="Ex: Geral"
                  required
                />
             </div>
             <div className="md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase">Título</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded focus:border-blue-500 outline-none font-bold"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Título do Post"
                  required
                />
             </div>
          </div>
          
          {/* Editor Rico no lugar do Textarea */}
          <div className="flex-1">
             <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Conteúdo</label>
             <RichTextEditor value={conteudo} onChange={setConteudo} />
          </div>

          <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancelar</button>
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 disabled:opacity-50">
              {loading ? "Publicando..." : "Publicar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}