// Janela que abre ao tocar em "Entrar" na home, para quem ainda não entrou neste aparelho:
// entrar com Google já, ou conhecer o app antes (tour rápido ou demonstração completa).
import { useState } from 'react';
import Janela from './Janela.jsx';
import Tour from './Tour.jsx';
import { semViuvas as n } from '../lib/tipografia.js';
import { Avancar } from './Icones.jsx';

export default function EscolherEntrada({ aoFechar, aoEntrar }) {
  const [tour, setTour] = useState(false);
  if (tour) return <Tour aoFechar={aoFechar} aoEntrar={aoEntrar} />;
  return (
    <Janela titulo="Entrar no Sonhário" aoFechar={aoFechar}>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: 'var(--muted)' }}>{n('Primeira vez por aqui? Você pode conhecer o app antes de criar a conta.')}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="btn btn-preto btn-grande" onClick={aoEntrar}>Entrar com Google</button>
        <button type="button" className="btn btn-linha btn-grande" onClick={() => setTour(true)}>Fazer o tour antes</button>
      </div>
      {/* <a> e não <Link>: a demonstração só liga quando a página carrega já em /demo (lib/demo.js). */}
      <a href="/demo" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700, color: 'var(--azul-escuro)' }}>{n('Ou explore o app por dentro, com sonhos de exemplo')} <Avancar size={15} /></a>
    </Janela>
  );
}
