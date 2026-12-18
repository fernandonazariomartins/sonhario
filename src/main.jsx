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
const tela = (n) => lazy(telas[n]);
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
      </Roteador>
    </EstadoProvider>
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD && !import.meta.env.VITE_DEMO) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  vigiarVersao();
}
