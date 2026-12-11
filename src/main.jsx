import { vigiarVersao } from './lib/versao.js';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';

// A demonstração publicada como página usa rotas com # (não depende do servidor).
const Roteador = import.meta.env.VITE_DEMO ? HashRouter : BrowserRouter;
import './styles.css';
import { EstadoProvider } from './lib/estado.jsx';
import Home from './pages/Home.jsx';
import AppLayout from './pages/AppLayout.jsx';
import Captura from './pages/Captura.jsx';
import Acervo from './pages/Acervo.jsx';
import Sonho from './pages/Sonho.jsx';
import Importar from './pages/Importar.jsx';
import Insights from './pages/Insights.jsx';
import Privacidade from './pages/Privacidade.jsx';
import Compartilhados from './pages/Compartilhados.jsx';
import Convite from './pages/Convite.jsx';
import ConviteTerapeuta from './pages/ConviteTerapeuta.jsx';
import Lixeira from './pages/Lixeira.jsx';
import Pessoas from './pages/Pessoas.jsx';
import Relatorio from './pages/Relatorio.jsx';
import Painel from './pages/Painel.jsx';
import Emocionario from './pages/Emocionario.jsx';
import EmocionarioPublico from './pages/EmocionarioPublico.jsx';
import { SONHO_DESTAQUE } from './lib/demoDados.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EstadoProvider>
      <Roteador>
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
      </Roteador>
    </EstadoProvider>
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD && !import.meta.env.VITE_DEMO) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  vigiarVersao();
}
