// Emocionário (/app/emocionario): seção escondida. Os textos e as ilustrações vêm do arquivo
// do livro que a própria pessoa importa; ficam só neste aparelho (veja lib/emocionario.js).
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEstado } from '../lib/estado.jsx';
import { lerLivro, guardarLivro, apagarLivro, lerArquivo } from '../lib/emocionario.js';
import { semViuvas } from '../lib/tipografia.js';
import { Voltar, Avancar, Fechar, Importar, Lixo, Restaurar } from '../components/Icones.jsx';

const tinta = (cor, pct = 12) => `color-mix(in srgb, ${cor} ${pct}%, #fff)`;
// semViuvas apara as pontas; aqui o espaço antes de uma ligação precisa ficar.
const comEspacos = (t) => { const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[2] ? m[1] + semViuvas(m[2]) + m[3] : t; };

function Paragrafo({ p, cor, ir }) {
  return (
    <p className={p.pergunta ? 'emo-pergunta' : undefined} style={p.pergunta ? { color: cor } : undefined}>
      {p.partes.map((x, i) => {
        if (x.ir) return <button key={i} type="button" className="emo-gancho" onClick={() => ir(x.ir)}>{x.t}</button>;
        if (x.livro) return <em key={i}>{x.t}</em>;
        if (x.enfase) return <em key={i}>{x.t}</em>;
        return <span key={i}>{comEspacos(x.t)}</span>;
      })}
    </p>
  );
}

function Card({ e, onClick, destaque }) {
  return (
    <button type="button" className={'emo-card' + (destaque ? ' destaque' : '')} onClick={onClick} style={{ '--c': e.cor }} aria-label={'Ler sobre ' + e.nome}>
      <span className="emo-card-img" style={{ background: tinta(e.cor) }}>
        <img src={e.ilustracao} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="emo-card-pe">
        <span className="emo-card-n">{String(e.n).padStart(2, '0')}</span>
        <strong style={{ color: e.corTexto }}>{e.nome}</strong>
        <span className="emo-card-autor">{e.ilustrador}</span>
      </span>
    </button>
  );
}

function Leitura({ e, livro, ir, sortear, fechar }) {
  const i = livro.emocoes.findIndex((x) => x.id === e.id);
  const ant = livro.emocoes[i - 1], prox = livro.emocoes[i + 1];
  return (
    <article className="emo-leitura" style={{ '--c': e.cor }}>
      <figure style={{ background: tinta(e.cor) }}>
        <img src={e.ilustracao} alt={'Ilustração de ' + e.ilustrador + ' para ' + e.nome} />
        <figcaption>Ilustração de {e.ilustrador}</figcaption>
      </figure>
      <div className="emo-texto">
        <div className="emo-texto-topo">
          <span className="rotulo">{e.n} de {livro.emocoes.length}</span>
          <button type="button" className="btn-icone" onClick={fechar} aria-label="Voltar aos cards"><Fechar size={16} /></button>
        </div>
        <h2 className="titulo-l" style={{ color: e.corTexto }}>{e.nome}</h2>
        <div className="leitura">
          {e.paragrafos.map((p, k) => <Paragrafo key={k} p={p} cor={e.corTexto} ir={ir} />)}
        </div>
        <div className="emo-nav">
          <button type="button" className="btn btn-linha" disabled={!ant} onClick={() => ant && ir(ant.id)}><Voltar size={16} /> {ant ? ant.nome : 'Início'}</button>
          <button type="button" className="btn btn-azul" onClick={sortear}><Restaurar size={16} /> Sortear outra</button>
          <button type="button" className="btn btn-linha" disabled={!prox} onClick={() => prox && ir(prox.id)}>{prox ? prox.nome : 'Fim'} <Avancar size={16} /></button>
        </div>
      </div>
    </article>
  );
}

function SobreOLivro({ livro, remover }) {
  const ilustradores = [...new Set(livro.emocoes.map((e) => e.ilustrador).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const edicao = [livro.cidade, livro.editora, livro.ano].filter(Boolean);
  return (
    <section className="painel emo-sobre" aria-label="Sobre o livro">
      {livro.capa && <img src={livro.capa} alt={'Capa do livro ' + livro.titulo} />}
      <div>
        <span className="rotulo">Sobre o livro</span>
        <h2 style={{ fontSize: 24, fontWeight: 400, letterSpacing: '-0.03em', margin: '6px 0 10px' }}>{livro.titulo}{livro.subtitulo && <span style={{ color: 'var(--muted)' }}>: {livro.subtitulo}</span>}</h2>
        <dl>
          {livro.autores.length > 0 && <><dt>Textos</dt><dd>{livro.autores.join(' e ')}</dd></>}
          {livro.original && <><dt>Título original</dt><dd><em>{livro.original}</em></dd></>}
          {livro.traducao && <><dt>Tradução</dt><dd>{livro.traducao}</dd></>}
          {edicao.length > 0 && <><dt>Edição brasileira</dt><dd>{edicao.length === 3 ? `${edicao[1]}, ${edicao[0]}, ${edicao[2]}` : edicao.join(', ')}</dd></>}
          {livro.isbn && <><dt>ISBN</dt><dd>{livro.isbn}</dd></>}
          {ilustradores.length > 0 && <><dt>Ilustrações</dt><dd>{semViuvas(ilustradores.join(', '))}</dd></>}
        </dl>
        <p className="emo-nota">
          {semViuvas('Textos e ilustrações pertencem aos autores, aos ilustradores e à editora. O Sonhário só abre o arquivo que você importou: ele fica guardado neste aparelho e não vai para nenhum servidor.')}
        </p>
        <button type="button" className="btn btn-linha" onClick={remover}><Lixo size={16} /> Remover do aparelho</button>
      </div>
    </section>
  );
}

export default function Emocionario() {
  const { avisar } = useEstado();
  const { id } = useParams();
  const navigate = useNavigate();
  const [livro, setLivro] = useState(undefined);
  const [erro, setErro] = useState('');
  const [lendo, setLendo] = useState(false);
  const [girando, setGirando] = useState(null);
  const campo = useRef(null);
  const topo = useRef(null);

  useEffect(() => { lerLivro().then((l) => setLivro(l || null)); }, []);

  const atual = livro && id ? livro.emocoes.find((e) => e.id === id) : null;

  const ir = useCallback((alvo) => {
    navigate('/app/emocionario/' + alvo);
    requestAnimationFrame(() => topo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [navigate]);

  const sortear = useCallback(() => {
    if (!livro || girando) return;
    const lista = livro.emocoes;
    const alvo = lista[Math.floor(Math.random() * lista.length)];
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduzir) { ir(alvo.id); return; }
    let passo = 0;
    const total = 16;
    const girar = () => {
      passo += 1;
      const e = passo >= total ? alvo : lista[Math.floor(Math.random() * lista.length)];
      setGirando(e);
      if (passo >= total) { setTimeout(() => { setGirando(null); ir(alvo.id); }, 420); return; }
      setTimeout(girar, 40 + passo * passo * 1.6);
    };
    girar();
  }, [livro, girando, ir]);

  // Setas do teclado trocam de emoção na leitura.
  useEffect(() => {
    if (!atual) return;
    const tecla = (ev) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) return;
      const i = livro.emocoes.findIndex((x) => x.id === atual.id);
      if (ev.key === 'ArrowRight' && livro.emocoes[i + 1]) ir(livro.emocoes[i + 1].id);
      if (ev.key === 'ArrowLeft' && livro.emocoes[i - 1]) ir(livro.emocoes[i - 1].id);
      if (ev.key === 'Escape') navigate('/app/emocionario');
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [atual, livro, ir, navigate]);

  const importar = async (arquivo) => {
    if (!arquivo) return;
    setErro(''); setLendo(true);
    try {
      const novo = await lerArquivo(arquivo);
      await guardarLivro(novo);
      setLivro(novo);
      avisar(`Emocionário aberto neste aparelho: ${novo.emocoes.length} emoções.`);
    } catch (e) {
      setErro(e.message || 'Não consegui ler o arquivo.');
    } finally { setLendo(false); if (campo.current) campo.current.value = ''; }
  };

  const remover = async () => {
    await apagarLivro();
    setLivro(null);
    navigate('/app/emocionario');
    avisar('Emocionário removido deste aparelho.');
  };

  if (livro === undefined) return <div className="emo-pagina"><p style={{ color: 'var(--muted)' }}>Carregando…</p></div>;

  if (!livro) {
    return (
      <div className="emo-pagina">
        <span className="rotulo">Seção escondida</span>
        <h1 className="titulo-l">Emocionário</h1>
        <div className="painel" style={{ padding: 24, maxWidth: 620, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ margin: 0, lineHeight: 1.6 }}>
            {semViuvas('Esta seção abre o seu arquivo do Emocionário (o .html do livro) aqui dentro do Sonhário: cada emoção vira um card com a ilustração dela, e dá para sortear uma e ler sobre ela.')}
          </p>
          <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--muted)', fontSize: 14 }}>
            {semViuvas('O arquivo é lido no navegador e fica guardado só neste aparelho. Em outro aparelho, importe de novo.')}
          </p>
          <input ref={campo} type="file" accept=".html,.htm,text/html" hidden onChange={(e) => importar(e.target.files?.[0])} />
          <div><button type="button" className="btn btn-azul btn-grande" disabled={lendo} onClick={() => campo.current?.click()}><Importar size={18} /> {lendo ? 'Lendo o livro…' : 'Escolher o arquivo'}</button></div>
          {erro && <p style={{ margin: 0, color: 'var(--danger)' }}>{erro}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="emo-pagina" ref={topo}>
      <header className="emo-cabeca">
        <div>
          <span className="rotulo">Seção escondida</span>
          <h1 className="titulo-l">{livro.titulo}</h1>
          {livro.subtitulo && <p className="emo-sub">{livro.subtitulo}{livro.autores.length > 0 && <> · {livro.autores.join(' e ')}</>}</p>}
        </div>
        <button type="button" className="btn btn-azul btn-grande" onClick={sortear} disabled={!!girando}><Restaurar size={18} /> Sortear uma emoção</button>
      </header>

      {girando && (
        <div className="emo-sorteio" style={{ '--c': girando.cor }} aria-live="polite">
          <span className="emo-sorteio-img" style={{ background: tinta(girando.cor) }}><img src={girando.miniatura || girando.ilustracao} alt="" /></span>
          <strong style={{ color: girando.corTexto }}>{girando.nome}</strong>
        </div>
      )}

      {atual && !girando && <Leitura e={atual} livro={livro} ir={ir} sortear={sortear} fechar={() => navigate('/app/emocionario')} />}
      {id && !atual && <p style={{ color: 'var(--muted)' }}>Essa emoção não está no livro. <Link to="/app/emocionario">Ver todas</Link></p>}

      <section aria-label="As emoções do livro">
        <div className="emo-grade-topo">
          <h2 style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>As {livro.emocoes.length} emoções</h2>
          <span style={{ color: 'var(--muted)', fontSize: 13 }}>na ordem do livro</span>
        </div>
        <div className="emo-grade">
          {livro.emocoes.map((e) => <Card key={e.id} e={e} destaque={atual?.id === e.id} onClick={() => ir(e.id)} />)}
        </div>
      </section>

      <SobreOLivro livro={livro} remover={remover} />
    </div>
  );
}
