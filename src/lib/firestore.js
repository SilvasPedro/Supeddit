import {
  collection,
  addDoc,
  serverTimestamp,
  updateDoc,
  deleteDoc, // <--- Importante: verifique se isso está aqui
  doc,
  getDocs,
  getDoc,
  setDoc,
  query,
  orderBy,
  where,
  arrayUnion,
  arrayRemove,
  increment,
} from "firebase/firestore";
import { db } from "./firebase";

const POSTS_COLLECTION = "posts";
const USERS_COLLECTION = "users";



// --- Funções de Posts ---

export const getPost = async (postId) => {
  const docRef = doc(db, "posts", postId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};

export const toggleLike = async (postId, userId, isLiked) => {
  const postRef = doc(db, "posts", postId);

  if (isLiked) {
    // Se já curtiu, remove o ID e decrementa contador (se houver)
    await updateDoc(postRef, {
      likes: arrayRemove(userId)
    });
  } else {
    // Se não curtiu, adiciona o ID
    await updateDoc(postRef, {
      likes: arrayUnion(userId)
    });
  }
};

export const addComment = async (postId, user, text) => {
  // 1. Cria o comentário na sub-coleção 'comments'
  await addDoc(collection(db, "posts", postId, "comments"), {
    texto: text,
    autorId: user.uid,
    autorNome: user.displayName || user.email,
    autorFoto: user.photoURL || null,
    autorCargo: user.cargo || null, // Se tivermos essa info no objeto user passado
    dataCriacao: serverTimestamp()
  });

  // 2. Atualiza o contador no post principal
  const postRef = doc(db, "posts", postId);
  await updateDoc(postRef, {
    comentariosCount: increment(1)
  });
};

export const getComments = async (postId) => {
  const q = query(
    collection(db, "posts", postId, "comments"),
    orderBy("dataCriacao", "asc") // Mais antigos primeiro (estilo chat/fórum)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
export const createPost = async (title, content, category, user) => {
  if (!user) throw new Error("Usuário não autenticado");

  try {
    // 1. Busca dados extras do usuário (Cargo) antes de postar
    const userDocRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userDocRef);
    const userData = userSnap.exists() ? userSnap.data() : {};

    // 2. Salva o post com os dados "congelados" do autor
    await addDoc(collection(db, "posts"), {
      titulo: title,
      conteudo: content,
      categoria: category || "Geral",
      autorId: user.uid,
      autorNome: user.displayName || user.email,
      autorFoto: user.photoURL || null,
      autorCargo: userData.cargo || "Colaborador", // <--- Salvamos o Cargo aqui!
      dataCriacao: serverTimestamp(),
      likes: [],
      comentariosCount: 0
    });

    // 3. Salva Categoria (código que já fizemos antes...)
    if (category) {
      const categoryId = category.toLowerCase().trim().replace(/\s+/g, '-');
      await setDoc(doc(db, "categories", categoryId), {
        label: category,
        id: categoryId
      });
    }

  } catch (error) {
    console.error("Erro ao criar post:", error);
    throw error;
  }
};

// 2. Nova função para buscar as categorias para o menu
export const getCategories = async () => {
  const q = query(collection(db, "categories"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data());
};

export const getPosts = async () => {
  const q = query(collection(db, POSTS_COLLECTION), orderBy("dataCriacao", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};

// Esta é a função que estava faltando no erro:
export const deletePost = async (postId) => {
  await deleteDoc(doc(db, POSTS_COLLECTION, postId));
};

export const updatePost = async (postId, newData) => {
  const docRef = doc(db, POSTS_COLLECTION, postId);
  await updateDoc(docRef, newData);
};

export const getUserPosts = async (userId) => {
  const q = query(
    collection(db, POSTS_COLLECTION),
    where("autorId", "==", userId),
    orderBy("dataCriacao", "desc")
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// --- Funções de Usuário (Perfil) ---

export const getUserProfile = async (userId) => {
  const docRef = doc(db, USERS_COLLECTION, userId);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? docSnap.data() : null;
};

export const updateUserProfile = async (userId, data) => {
  const docRef = doc(db, USERS_COLLECTION, userId);
  await setDoc(docRef, data, { merge: true });
};
// Certifique-se de que 'deleteDoc' e 'increment' já estão nos imports lá em cima!

/**
 * Atualiza o texto de um comentário
 */
export const updateComment = async (postId, commentId, newText) => {
  const commentRef = doc(db, "posts", postId, "comments", commentId);
  await updateDoc(commentRef, {
    texto: newText
  });
};

/**
 * Exclui um comentário e decrementa o contador
 */
export const deleteComment = async (postId, commentId) => {
  // 1. Remove o documento do comentário
  await deleteDoc(doc(db, "posts", postId, "comments", commentId));

  // 2. Decrementa o contador no post principal
  const postRef = doc(db, "posts", postId);
  await updateDoc(postRef, {
    comentariosCount: increment(-1)
  });
};