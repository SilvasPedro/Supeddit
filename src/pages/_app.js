// Importante: O caminho deve apontar corretamente para seu arquivo globals.css
import "../styles/globals.css"; 

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}