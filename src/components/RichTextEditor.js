import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
// ATENÇÃO: Mudou o import do CSS para 'react-quill-new'
import "react-quill-new/dist/quill.snow.css"; 
import { storage } from "../lib/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

// ATENÇÃO: Mudou o import da biblioteca para 'react-quill-new'
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export default function RichTextEditor({ value, onChange }) {
  const quillRef = useRef(null);

  // Manipulador de Imagem Customizado
  const imageHandler = () => {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (file) {
        try {
          const fileRef = ref(storage, `uploads/${Date.now()}-${file.name}`);
          const snapshot = await uploadBytes(fileRef, file);
          const url = await getDownloadURL(snapshot.ref);

          // O react-quill-new usa uma ref um pouco diferente, mas geralmente
          // o método getEditor() ainda funciona.
          const editor = quillRef.current.getEditor();
          const range = editor.getSelection();
          // Se perder o foco, range pode ser null, então inserimos no final ou no index 0
          const index = range ? range.index : 0;
          
          editor.insertEmbed(index, "image", url);
        } catch (error) {
          console.error("Erro ao enviar imagem:", error);
          alert("Falha ao enviar imagem.");
        }
      }
    };
  };

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote', 'code-block'],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        ['link', 'image'],
        ['clean']
      ],
      handlers: {
        image: imageHandler
      }
    }
  }), []);

  return (
    <div className="bg-white text-black">
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        className="h-64 mb-12"
      />
    </div>
  );
}