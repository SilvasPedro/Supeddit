import { useState } from "react";
import { createPost } from "../lib/firestore";

export default function NewPostModal({ isOpen, onClose, user, onSuccess }) {
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createPost(titulo, conteudo, user);
      setTitulo("");
      setConteudo("");
      onSuccess(); // Recarrega o feed e fecha
      onClose();
    } catch (error) {
      alert("Erro ao criar post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-200">
          <h2 className="text-lg font-medium">Criar Publicação</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4">
          <input
            type="text"
            placeholder="Título interessante"
            className="w-full text-lg font-semibold mb-4 p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
            maxLength={100}
          />
          
          <textarea
            placeholder="No que você está pensando? (Markdown suportado)"
            className="w-full h-40 p-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 resize-none font-mono text-sm"
            value={conteudo}
            onChange={(e) => setConteudo(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 mt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-full font-bold transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold transition disabled:opacity-50"
            >
              {loading ? "Postando..." : "Postar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}