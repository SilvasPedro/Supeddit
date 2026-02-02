import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  updateDoc, 
  doc,
  getDocs,
  query,
  orderBy
} from "firebase/firestore";
import { db } from "./firebase";

// Referência à coleção
const POSTS_COLLECTION = "posts";

/**
 * Cria um novo post no Firestore
 */
export const createPost = async (title, content, user) => {
  if (!user) throw new Error("Usuário não autenticado");

  try {
    await addDoc(collection(db, POSTS_COLLECTION), {
      titulo: title,
      conteudo: content, // Markdown ou HTML
      autorId: user.uid,
      autorNome: user.displayName || user.email,
      autorFoto: user.photoURL || null,
      dataCriacao: serverTimestamp(),
      likes: [], // Array de UIDs
      comentariosCount: 0
    });
  } catch (error) {
    console.error("Erro ao criar post:", error);
    throw error;
  }
};

/**
 * Busca posts ordenados por data (Feed Inicial)
 */
export const getPosts = async () => {
  const q = query(collection(db, POSTS_COLLECTION), orderBy("dataCriacao", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};