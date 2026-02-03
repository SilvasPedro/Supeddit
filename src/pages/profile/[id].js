import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import useAuth from "../../hooks/useAuth"; // Ajuste o caminho dos imports (voltou uma pasta)
import Layout from "../../components/Layout";
import PostCard from "../../components/PostCard";
import { getUserProfile, updateUserProfile, getUserPosts } from "../../lib/firestore";
import { updateProfile } from "firebase/auth";

export default function UserProfile() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { id } = router.query; // Pega o ID da URL (ex: /profile/XYZ123)

  // Verifica se o perfil sendo visitado é o meu
  const isMyProfile = user && id === user.uid;

  const [profileData, setProfileData] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  
  // Estados de Edição (Só usados se isMyProfile for true)
  const [activeTab, setActiveTab] = useState("posts"); 
  const [editName, setEditName] = useState("");
  const [editCargo, setEditCargo] = useState("");
  const [editTurno, setEditTurno] = useState("");
  const [editPhoto, setEditPhoto] = useState("");
  const [saving, setSaving] = useState(false);

  // Carregar dados quando o ID da URL mudar
  useEffect(() => {
    if (id) {
      loadProfile(id);
    }
  }, [id]);

  const loadProfile = async (targetId) => {
    // 1. Busca dados do perfil (Firestore)
    const data = await getUserProfile(targetId);
    
    // 2. Busca posts desse usuário
    const posts = await getUserPosts(targetId);
    
    setProfileData(data);
    setUserPosts(posts);

    // Se for meu perfil, preenche os campos de edição
    if (data) {
       setEditCargo(data.cargo || "");
       setEditTurno(data.turno || "");
    }
  };

  // Se for meu perfil, preenche nome/foto do Auth também
  useEffect(() => {
    if (isMyProfile && user) {
      setEditName(user.displayName || "");
      setEditPhoto(user.photoURL || "");
    }
  }, [isMyProfile, user]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isMyProfile) return;
    setSaving(true);

    try {
      await updateProfile(user, { displayName: editName, photoURL: editPhoto });
      await updateUserProfile(user.uid, { 
        cargo: editCargo, 
        turno: editTurno,
        // Salvamos nome/foto no firestore também para facilitar buscas futuras
        nome: editName,
        foto: editPhoto 
      });
      alert("Perfil atualizado!");
      loadProfile(id); // Recarrega
      setActiveTab("posts");
    } catch (error) {
      alert("Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  if (!id) return <p>Carregando...</p>;

  // Determinar quais dados exibir (Do firestore ou do Auth se for fallback)
  const displayPhoto = profileData?.foto || (isMyProfile ? user?.photoURL : null) || "https://via.placeholder.com/150";
  const displayName = profileData?.nome || (isMyProfile ? user?.displayName : "Usuário");
  const displayCargo = profileData?.cargo || "Cargo não definido";

  return (
    <Layout>
      {/* Header do Perfil */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <img 
          src={displayPhoto} 
          alt="Avatar" 
          className="w-24 h-24 rounded-full border-4 border-blue-50 object-cover"
        />
        <div className="text-center md:text-left flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{displayName}</h1>
          <p className="text-gray-500">{displayCargo} • {profileData?.turno || "Turno não informado"}</p>
        </div>
        
        {/* Só mostra botões de edição se for O DONO do perfil */}
        {isMyProfile && (
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab("posts")}
              className={`px-4 py-2 rounded-full font-medium transition ${activeTab === 'posts' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Meus Posts
            </button>
            <button 
              onClick={() => setActiveTab("edit")}
              className={`px-4 py-2 rounded-full font-medium transition ${activeTab === 'edit' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Editar Perfil
            </button>
          </div>
        )}
      </div>

      {activeTab === "posts" ? (
        <div className="space-y-4">
          <h2 className="font-bold text-gray-700 text-lg">Publicações de {displayName}</h2>
          {userPosts.length > 0 ? (
            userPosts.map(post => (
              <PostCard key={post.id} post={post} onDelete={() => loadProfile(id)} />
            ))
          ) : (
            <p className="text-gray-500 text-center py-10">Nenhuma publicação encontrada.</p>
          )}
        </div>
      ) : (
        /* Formulário de Edição (Só aparece para o dono) */
        <div className="bg-white border border-gray-200 rounded-lg p-6 max-w-2xl mx-auto">
           <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nome</label>
                <input value={editName} onChange={e => setEditName(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Foto URL</label>
                <input value={editPhoto} onChange={e => setEditPhoto(e.target.value)} className="w-full p-2 border rounded" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-sm font-medium mb-1">Cargo</label>
                   <input value={editCargo} onChange={e => setEditCargo(e.target.value)} className="w-full p-2 border rounded" />
                </div>
                <div>
                   <label className="block text-sm font-medium mb-1">Turno</label>
                   <select value={editTurno} onChange={e => setEditTurno(e.target.value)} className="w-full p-2 border rounded bg-white">
                      <option value="">Selecione...</option>
                      <option value="Manhã">Manhã</option>
                      <option value="Tarde">Tarde</option>
                      <option value="Noite">Noite</option>
                      <option value="Comercial">Comercial</option>
                   </select>
                </div>
              </div>
              <button type="submit" disabled={saving} className="w-full bg-blue-600 text-white font-bold py-2 rounded">
                 {saving ? "Salvando..." : "Salvar"}
              </button>
           </form>
        </div>
      )}
    </Layout>
  );
}