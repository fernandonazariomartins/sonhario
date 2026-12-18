import { vigiarVersao } from './lib/versao.js';
import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';

// A demonstração publicada como página usa rotas com # (não depende do servidor).
const Roteador = import.meta.env.VITE_DEMO ? HashRouter : BrowserRouter;
import './styles.css';
import { EstadoProvider } from './lib/estado.jsx';

// Cada tela chega só quando é aberta: quem abre o gravador não espera baixar o acervo,
// as observações e a home inteiros. Depois de abrir, o resto vem em segundo plano.
const telas = {
  Home: () => import('./pages/Home.jsx'),
  AppLayout: () => import('./pages/AppLayout.jsx'),
  Captura: () => import('./pages/Captura.jsx'),
  Acervo: () => import('./pages/Acervo.jsx'),
  Sonho: () => import('./pages/Sonho.jsx'),
  Importar: () => import('./pages/Importar.jsx'),
  Insights: () => import('./pages/Insights.jsx'),
  Privacidade: () => import('./pages/Privacidade.jsx'),
  Compartilhados: () => import('./pages/Compartilhados.jsx'),
  Convite: () => import('./pages/Convite.jsx'),
  ConviteTerapeuta: () => import('./pages/ConviteTerapeuta.jsx'),
  Lixeira: () => import('./pages/Lixeira.jsx'),
  Pessoas: () => import('./pages/Pessoas.jsx'),
  Relatorio: () => import('./pages/Relatorio.jsx'),
  Painel: () => import('./pages/Painel.jsx'),
  Emocionario: () => import('./pages/Emocionario.jsx'),
  EmocionarioPublico: () => import('./pages/EmocionarioPublico.jsx'),
};
// Depois de uma versão nova ir ao ar, uma aba aberta antes pede arquivos que já não existem.
// Nesse caso recarrega uma vez (com a versão nova), em vez de deixar a tela em branco.
const RECARREGOU = 'sonhario:recarregou-versao';
// Recarrega do zero: apaga os arquivos guardados pelo app e pede ao navegador a versão atual.
async function recarregarDoZero() {
  try {
    if ('caches' in window) for (const k of await caches.keys()) if (k.startsWith('sonhario-')) await caches.delete(k);
    const reg = await navigator.serviceWorker?.getRegistration();
    await reg?.update();
  } catch { /* recarrega mesmo assim */ }
  location.reload();
}
const tela = (n) => lazy(() => telas[n]().then((m) => { sessionStorage.removeItem(RECARREGOU); return m; }, (e) => {
  if (!sessionStorage.getItem(RECARREGOU)) { sessionStorage.setItem(RECARREGOU, '1'); recarregarDoZero(); return new Promise(() => {}); }
  throw e;
}));

// Se uma tela quebrar, mostra o erro e um botão para recarregar, em vez de sumir com tudo.
class Falha extends React.Component {
  constructor(p) { super(p); this.state = { erro: null }; }
  static getDerivedStateFromError(erro) { return { erro }; }
  componentDidCatch(erro) { console.error(erro); }
  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <div style={{ padding: 32, maxWidth: 560, margin: '40px auto', display: 'flex', flexDirection: 'column', gap: 12, fontFamily: 'Manrope, sans-serif' }}>
        <strong style={{ fontSize: 18 }}>Algo deu errado ao abrir esta tela.</strong>
        <span style={{ color: '#5b6472', fontSize: 14 }}>{String(this.state.erro?.message || this.state.erro)}</span>
        <button type="button" className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => { sessionStorage.removeItem(RECARREGOU); recarregarDoZero(); }}>Recarregar</button>
      </div>
    );
  }
}
const Home = tela('Home');
const AppLayout = tela('AppLayout');
const Captura = tela('Captura');
const Acervo = tela('Acervo');
const Sonho = tela('Sonho');
const Importar = tela('Importar');
const Insights = tela('Insights');
const Privacidade = tela('Privacidade');
const Compartilhados = tela('Compartilhados');
const Convite = tela('Convite');
const ConviteTerapeuta = tela('ConviteTerapeuta');
const Lixeira = tela('Lixeira');
const Pessoas = tela('Pessoas');
const Relatorio = tela('Relatorio');
const Painel = tela('Painel');
const Emocionario = tela('Emocionario');
const EmocionarioPublico = tela('EmocionarioPublico');

// Com a primeira tela já na mão, baixa as outras sem pressa (abrir uma depois fica instantâneo).
const adiantar = () => Object.values(telas).forEach((f) => f().catch(() => {}));
if ('requestIdleCallback' in window) requestIdleCallback(adiantar, { timeout: 4000 }); else setTimeout(adiantar, 2500);
import { SONHO_DESTAQUE } from './lib/demoDados.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EstadoProvider>
      <Roteador future={{ v7_startTransition: true }}>
        <Falha>
        <Suspense fallback={<div className="tela-carregando" role="status" aria-label="Carregando" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          {/* Demonstração: abre um sonho de exemplo, com o app inteiro para explorar (lib/demo.js). */}
          <Route path="/demo" element={<Navigate to={'/app/sonho/' + SONHO_DESTAQUE} replace />} />
          <Route path="/privacidade" element={<Privacidade />} />
          <Route path="/emocionario" element={<EmocionarioPublico />} />
          <Route path="/emocionario/:id" element={<EmocionarioPublico />} />
          <Route path="/convite/:token" element={<Convite />} />
          <Route path="/terapeuta/:token" element={<ConviteTerapeuta />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Captura />} />
            <Route path="acervo" element={<Acervo />} />
            <Route path="sonho/:id" element={<Sonho />} />
            <Route path="importar" element={<Importar />} />
            <Route path="observacoes" element={<Insights />} />
            <Route path="insights" element={<Navigate to="/app/observacoes" replace />} />
            <Route path="lixeira" element={<Lixeira />} />
            <Route path="pessoas" element={<Pessoas />} />
            <Route path="relatorio" element={<Relatorio />} />
            <Route path="painel" element={<Painel />} />
            <Route path="emocionario" element={<Emocionario />} />
            <Route path="emocionario/:id" element={<Emocionario />} />
            <Route path="compartilhados" element={<Compartilhados />} />
            <Route path="compartilhados/:dono" element={<Compartilhados />} />
            <Route path="compartilhados/:dono/:id" element={<Compartilhados />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
        </Falha>
      </Roteador>
    </EstadoProvider>
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD && !import.meta.env.VITE_DEMO) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  vigiarVersao();
}
