// /emocionario: a seção do Emocionário aberta para quem não tem conta (ou não entrou),
// com o topo da home e um convite para criar a conta. Dentro do app, ela vive em /app/emocionario.
import { Link } from 'react-router-dom';
import { useEstado } from '../lib/estado.jsx';
import Logo from '../components/Logo.jsx';
import Assinatura from '../components/Assinatura.jsx';
import Emocionario from './Emocionario.jsx';
import './home.css';

export default function EmocionarioPublico() {
  const { usuario, entrar, aviso } = useEstado();
  return (
    <div className="home">
      <header className="h-topo">
        <div className="h-topo-miolo">
          <Link to="/" style={{ textDecoration: 'none' }}><Logo /></Link>
          <div className="h-topo-acoes">
            {usuario
              ? <Link className="h-link-topo" to="/app">Abrir o app</Link>
              : <button type="button" className="h-link-topo" onClick={entrar}>Entrar</button>}
          </div>
        </div>
      </header>
      <main>
        <Emocionario base="/emocionario" />
      </main>
      <footer style={{ borderTop: '1px solid var(--line)', padding: '24px 20px', display: 'flex', justifyContent: 'center' }}>
        <Assinatura />
      </footer>
      {aviso && (
        <div className="toast" role="status" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span>{aviso.msg}</span>
        </div>
      )}
    </div>
  );
}
