// Emocionário (/app/emocionario): seção escondida, aberta pela busca do acervo.
// Duas fontes, em abas:
// - "Do Sonhário": textos originais (lib/emocoesSonhario.js), visíveis para todos.
// - "Livro": o arquivo do Emocionário que a própria pessoa importou. Fica neste aparelho e numa
//   cópia privada da conta dela; nunca no repositório nem para outras pessoas.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useEstado } from '../lib/estado.jsx';
import { lerLivro, guardarLivro, apagarLivro, lerArquivo, lerDaConta, guardarNaConta, apagarDaConta } from '../lib/emocionario.js';
import { EMOCOES, FAMILIAS, porId } from '../lib/emocoesSonhario.js';
import { amazon } from '../lib/amazon.js';
import IlustraEmocao from '../components/IlustraEmocao.jsx';
import Realce from '../components/Realce.jsx';
import { sonhosDaEmocao, contarPorEmocao } from '../lib/palavrasEmocao.js';
import { ehAnotacao } from '../lib/sonhos.js';
import { OBRAS } from '../lib/obrasEmocao.js';
import { arrumarNuvem } from '../lib/nuvem.js';
import { semViuvas } from '../lib/tipografia.js';
import { Voltar, Avancar, Fechar, Importar, Lixo, Restaurar, Mic, Mural, Pontos, Imagem as IconeImagem, Ok } from '../components/Icones.jsx';

const ASIN_LIVRO = '8543106591'; // Emocionário, Sextante, 2018 (ISBN 978-85-431-0659-5)
// Número pseudoaleatório estável para (semente, texto): a nuvem muda a cada visita, não a cada clique.
const sorte = (semente, texto) => { let h = semente >>> 0; for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0; h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const embaralhar = (lista, semente) => [...lista].sort((a, b) => sorte(semente + 7, a.id) - sorte(semente + 7, b.id));
const tinta = (cor, pct = 12) => `color-mix(in srgb, ${cor} ${pct}%, #fff)`;
// semViuvas apara as pontas; aqui o espaço antes de uma ligação precisa ficar.
const comEspacos = (t) => { const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[2] ? m[1] + semViuvas(m[2]) + m[3] : t; };

// Emoções do Sonhário no mesmo formato de lista que as do livro.
const DO_SONHARIO = EMOCOES.map((x, i) => {
  const f = FAMILIAS[x.familia];
  return { ...x, n: i + 1, cor: f.cor, corTexto: f.cor, familiaNome: f.nome };
});

/* ---------- seus sonhos com esta emoção ---------- */

const dataCurta = (d) => (d ? new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : '');

// Procura as palavras da emoção nos sonhos da pessoa. Não interpreta: só mostra onde aparecem.
function SeusSonhos({ id, nome, cor }) {
  const { sonhos, carregado, podeLer, usuario, temLogin, entrar } = useEstado();
  const [todos, setTodos] = useState(false);
  const { termos, achados } = useMemo(() => sonhosDaEmocao(sonhos, id, nome), [sonhos, id, nome]);
  useEffect(() => setTodos(false), [id]);
  const titulo = <span className="rotulo-forte" style={{ color: cor }}>Seus sonhos com {nome.toLowerCase()}</span>;
  if (temLogin && !usuario) {
    return (
      <section className="emo-seus">
        {titulo}
        <p className="emo-seus-vazio">{semViuvas('Entre no Sonhário para ver aqui os seus sonhos em que essa emoção aparece.')}</p>
        <div><button type="button" className="btn btn-linha" onClick={entrar}>Entrar com Google</button></div>
      </section>
    );
  }
  if (!podeLer) return <section className="emo-seus">{titulo}<p className="emo-seus-vazio">Destranque o acervo para ver seus sonhos com essa emoção.</p></section>;
  if (!carregado) return <section className="emo-seus">{titulo}<p className="emo-seus-vazio">Procurando…</p></section>;
  const mostrar = todos ? achados : achados.slice(0, 5);
  return (
    <section className="emo-seus">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
        {titulo}
        <span className="emo-card-autor">{achados.length === 1 ? '1 registro' : achados.length + ' registros'}</span>
      </div>
      {achados.length === 0
        ? <p className="emo-seus-vazio">{semViuvas(`Nenhum registro seu fala em ${nome.toLowerCase()} por enquanto. Quando um sonho trouxer essa emoção, vale escrever o nome dela no relato.`)}</p>
        : (
          <ul className="emo-seus-lista">
            {mostrar.map(({ s, trecho }) => (
              <li key={s.id}>
                <Link to={'/app/sonho/' + s.id} className="emo-seu">
                  <span className="emo-seu-topo">
                    <strong className="sigilo">{s.titulo?.trim() ? <Realce texto={s.titulo} termos={termos} viuvas={false} /> : (ehAnotacao(s) ? 'Anotação sem título' : 'Sonho sem título')}</strong>
                    <span>{dataCurta(s.sonhado_em)}</span>
                  </span>
                  {trecho && <span className="emo-seu-trecho sigilo"><Realce texto={trecho} termos={termos} /></span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      {achados.length > 5 && <div><button type="button" className="btn btn-linha" onClick={() => setTodos(!todos)}>{todos ? 'Mostrar menos' : `Ver todos os ${achados.length}`}</button></div>}
      {achados.length > 0 && <Link className="emo-card-autor" to={'/app/acervo?q=' + encodeURIComponent(nome.toLowerCase())}>Buscar “{nome.toLowerCase()}” no acervo</Link>}
    </section>
  );
}

/* ---------- livro ---------- */


// Texto do livro em blocos: introdução corrida; cada pergunta numa caixa; itens com travessão
// viram cartões (com o rótulo antes dos dois-pontos em destaque); a frase final que leva a
// outra emoção vira um botão.
const ehItem = (p) => /^\s*[–—-]\s/.test(p.partes[0]?.t || '');
const temGancho = (p) => p.partes.some((x) => x.ir);
function Partes({ partes, ir }) {
  return partes.map((x, i) => {
    if (x.ir) return <button key={i} type="button" className="emo-gancho" onClick={() => ir(x.ir)}>{x.t}</button>;
    if (x.livro || x.enfase) return <em key={i}>{x.t}</em>;
    return <span key={i}>{comEspacos(x.t)}</span>;
  });
}
function Item({ p, ir }) {
  const [primeira, ...resto] = p.partes;
  const t = (primeira?.t || '').replace(/^\s*[–—-]\s*/, '');
  const dois = t.indexOf(':');
  if (dois > 0 && dois < 42) {
    return (
      <li className="emo-item">
        <strong>{t.slice(0, dois)}</strong>
        <span><Partes partes={[{ ...primeira, t: t.slice(dois + 1).trim() }, ...resto]} ir={ir} /></span>
      </li>
    );
  }
  return <li className="emo-item"><span><Partes partes={[{ ...primeira, t: t.replace(/;\s*$/, '') }, ...resto]} ir={ir} /></span></li>;
}
function Corpo({ ps, ir }) {
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    if (ehItem(ps[i])) {
      const itens = [];
      while (i < ps.length && ehItem(ps[i])) itens.push(ps[i++]);
      i--;
      out.push(<ul key={'l' + i} className="emo-itens">{itens.map((p, k) => <Item key={k} p={p} ir={ir} />)}</ul>);
    } else out.push(<p key={i}><Partes partes={ps[i].partes} ir={ir} /></p>);
  }
  return out;
}
function TextoLivro({ paragrafos, cor, ir }) {
  const ps = [...paragrafos];
  // A última frase com ligação para outra emoção vira o botão do fim.
  const fim = ps.length && temGancho(ps[ps.length - 1]) && !ps[ps.length - 1].pergunta ? ps.pop() : null;
  const intro = [];
  const caixas = [];
  for (const p of ps) {
    if (p.pergunta) caixas.push({ titulo: p, corpo: [] });
    else if (caixas.length) caixas[caixas.length - 1].corpo.push(p);
    else intro.push(p);
  }
  const alvo = fim?.partes.find((x) => x.ir);
  return (
    <div className="emo-texto-livro">
      {intro.length > 0 && <div className="leitura"><Corpo ps={intro} ir={ir} /></div>}
      {caixas.map((c, k) => (
        <section key={k} className="emo-caixa" style={{ background: tinta(cor, 6), borderColor: tinta(cor, 22) }}>
          <h3 style={{ color: cor }}><Partes partes={c.titulo.partes} ir={ir} /></h3>
          <div className="leitura"><Corpo ps={c.corpo} ir={ir} /></div>
        </section>
      ))}
      {fim && (
        <button type="button" className="emo-ponte" onClick={() => ir(alvo.ir)} style={{ borderColor: tinta(cor, 30) }}>
          <span>{fim.partes.map((x) => x.t).join('').replace(/\s+/g, ' ').trim()}</span>
          <Avancar size={18} />
        </button>
      )}
    </div>
  );
}

function CardLivro({ e, onClick, destaque }) {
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

function Navegacao({ lista, e, ir, sortear }) {
  const i = lista.findIndex((x) => x.id === e.id);
  const ant = lista[i - 1], prox = lista[i + 1];
  return (
    <div className="emo-nav">
      <button type="button" className="btn btn-linha" disabled={!ant} onClick={() => ant && ir(ant.id)}><Voltar size={16} /> {ant ? ant.nome : 'Início'}</button>
      <button type="button" className="btn btn-azul" onClick={sortear}><Restaurar size={16} /> Sortear outra</button>
      <button type="button" className="btn btn-linha" disabled={!prox} onClick={() => prox && ir(prox.id)}>{prox ? prox.nome : 'Fim'} <Avancar size={16} /></button>
    </div>
  );
}

function LeituraLivro({ e, livro, ir, sortear, fechar }) {
  const [aba, setAba] = useState('texto');
  useEffect(() => setAba('texto'), [e.id]);
  const n = useContagem(e.id, e.nome);
  return (
    <article className="emo-leitura" style={{ '--c': e.cor }}>
      <figure style={{ background: tinta(e.cor) }}>
        <div className="emo-figura-fixa">
          <img src={e.ilustracao} alt={'Ilustração de ' + e.ilustrador + ' para ' + e.nome} />
          <figcaption>Ilustração de {e.ilustrador} · {livro.titulo}</figcaption>
        </div>
      </figure>
      <div className="emo-texto">
        <div className="emo-texto-topo">
          <span className="rotulo">{e.n} de {livro.emocoes.length} · do livro</span>
          <button type="button" className="btn-icone" onClick={fechar} aria-label="Voltar aos cards"><Fechar size={16} /></button>
        </div>
        <h2 className="titulo-l" style={{ color: e.corTexto }}>{e.nome}</h2>
        <Abas abas={[['texto', 'Texto do livro'], ['sonhos', 'Seus sonhos' + (n ? ` · ${n}` : '')]]} aba={aba} setAba={setAba} cor={e.corTexto} />
        {aba === 'texto' ? <div className="emo-aba"><TextoLivro paragrafos={e.paragrafos} cor={e.corTexto} ir={ir} /></div>
          : <div className="emo-aba"><SeusSonhos id={e.id} nome={e.nome} cor={e.corTexto} /></div>}
        <Navegacao lista={livro.emocoes} e={e} ir={ir} sortear={sortear} />
      </div>
    </article>
  );
}

function SobreOLivro({ livro, remover, naConta }) {
  const ilustradores = [...new Set(livro.emocoes.map((e) => e.ilustrador).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const edicao = livro.editora ? `${livro.editora}, ${livro.cidade}, ${livro.ano}` : '';
  return (
    <section className="painel emo-sobre" aria-label="Sobre o livro">
      {livro.capa && <img src={livro.capa} alt={'Capa do livro ' + livro.titulo} />}
      <div>
        <span className="rotulo">Sobre o livro</span>
        <h2 style={{ fontSize: 24, fontWeight: 400, letterSpacing: '-0.03em', margin: '6px 0 10px' }}>{livro.titulo}{livro.subtitulo && <span style={{ color: 'var(--muted)' }}>: {livro.subtitulo}</span>}</h2>
        <dl>
          {livro.autores?.length > 0 && <><dt>Textos</dt><dd>{livro.autores.join(' e ')}</dd></>}
          {livro.original && <><dt>Título original</dt><dd><em>{livro.original}</em></dd></>}
          {livro.traducao && <><dt>Tradução</dt><dd>{livro.traducao}</dd></>}
          {edicao && <><dt>Edição brasileira</dt><dd>{edicao}</dd></>}
          {livro.isbn && <><dt>ISBN</dt><dd>{livro.isbn}</dd></>}
          {ilustradores.length > 0 && <><dt>Ilustrações</dt><dd>{semViuvas(ilustradores.join(', '))}</dd></>}
        </dl>
        <p className="emo-nota">
          {semViuvas('Textos e ilustrações pertencem aos autores, aos ilustradores e à editora. Esta aba mostra o arquivo que você importou, guardado neste aparelho' + (naConta ? ' e numa cópia privada da sua conta, que só você acessa.' : '.'))}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <a className="btn btn-preto" href={amazon(ASIN_LIVRO)} target="_blank" rel="noopener noreferrer sponsored">Ver o livro na Amazon</a>
          <button type="button" className="btn btn-linha" onClick={remover}><Lixo size={16} /> Remover o livro</button>
        </div>
      </div>
    </section>
  );
}

function ImportarLivro({ importar, lendo, erro, voltar }) {
  const campo = useRef(null);
  return (
    <div className="painel emo-importar">
      <div>
        <strong>Abrir o seu Emocionário</strong>
        <p>{semViuvas('Se você tem o arquivo .html do livro, escolha-o aqui uma vez: cada emoção vira um card com a ilustração original. Com uma conta no Sonhário, ele abre em qualquer aparelho seu.')}</p>
        {erro && <p style={{ color: 'var(--danger)' }}>{erro}</p>}
      </div>
      <input ref={campo} type="file" accept=".html,.htm,text/html" hidden onChange={(e) => { importar(e.target.files?.[0]); e.target.value = ''; }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="btn btn-azul" disabled={lendo} onClick={() => campo.current?.click()}><Importar size={16} /> {lendo ? 'Lendo o livro…' : 'Escolher o arquivo'}</button>
        <button type="button" className="btn btn-linha" onClick={voltar}><Voltar size={16} /> Voltar</button>
      </div>
    </div>
  );
}

/* ---------- do Sonhário ---------- */

// Emoções do Sonhário que também estão no livro (pelo id; algumas têm outro nome lá).
const NO_LIVRO_COMO = { espanto: 'perplexidade', nojo: 'aversao' };
const doLivro = (livro, id) => (livro ? livro.emocoes.find((x) => x.id === (NO_LIVRO_COMO[id] || id)) || null : null);

// Imagem da emoção: a ilustração do livro, se a pessoa tem o arquivo; para quem não entrou,
// uma obra de domínio público; senão, o recorte do Sonhário (também se a obra não carregar).
function Imagem({ e, livroE, obra, mini, className }) {
  if (livroE) return <img src={mini ? (livroE.miniatura || livroE.ilustracao) : livroE.ilustracao} alt="" loading="lazy" decoding="async" className={className} />;
  // key: cada obra começa do zero (uma falha não passa para a próxima emoção).
  if (obra) return <ImagemObra key={obra.img} e={e} obra={obra} className={className} />;
  return <IlustraEmocao id={e.id} cor={e.cor} className={className} />;
}

// Obra do museu: se falhar, tenta de novo duas vezes (o museu às vezes demora com muitas
// imagens ao mesmo tempo); só então mostra o recorte.
function ImagemObra({ e, obra, className }) {
  const [tentativa, setTentativa] = useState(0);
  const [pronta, setPronta] = useState(false);
  if (tentativa > 2) return <IlustraEmocao id={e.id} cor={e.cor} className={className} />;
  const src = tentativa ? `${obra.img}?t=${tentativa}` : obra.img;
  // Só aparece depois de carregar: nada de ícone de imagem quebrada enquanto tenta de novo.
  return <img src={src} alt="" decoding="async" className={className} style={{ opacity: pronta ? 1 : 0, transition: 'opacity .25s' }} onLoad={() => setPronta(true)} onError={() => { setPronta(false); setTimeout(() => setTentativa((t) => t + 1), 600 * (tentativa + 1)); }} />;
}

function CreditoObra({ obra }) {
  return <>{obra.artista}, <a href={obra.link} target="_blank" rel="noopener noreferrer"><em>{obra.titulo}</em></a>, {obra.ano} · domínio público, Cleveland Museum of Art</>;
}

function CardSonhario({ e, livroE, obra, onClick, destaque }) {
  return (
    <button type="button" className={'emo-card' + (destaque ? ' destaque' : '')} onClick={onClick} style={{ '--c': e.cor }} aria-label={'Ler sobre ' + e.nome}>
      <span className="emo-card-img" style={livroE ? { background: tinta(livroE.cor) } : undefined}><Imagem e={e} livroE={livroE} obra={obra} /></span>
      <span className="emo-card-pe">
        <span className="emo-card-n">{String(e.n).padStart(2, '0')}</span>
        <strong style={{ color: e.cor }}>{e.nome}</strong>
        <span className="emo-card-autor">{livroE ? e.familiaNome + ' · ilustração do livro' : obra ? obra.artista : e.familiaNome}</span>
      </span>
    </button>
  );
}

// Abas da coluna de leitura: cada uma mostra uma coisa só, para o texto não embolar.
function Abas({ abas, aba, setAba, cor }) {
  return (
    <div className="emo-leitura-abas" role="tablist">
      {abas.map(([v, r]) => (
        <button key={v} type="button" role="tab" aria-selected={aba === v} onClick={() => setAba(v)} style={aba === v ? { color: cor, borderColor: cor } : undefined}>{r}</button>
      ))}
    </div>
  );
}

function useContagem(id, nome) {
  const { sonhos, podeLer, usuario, temLogin } = useEstado();
  return useMemo(() => (podeLer && !(temLogin && !usuario) ? sonhosDaEmocao(sonhos, id, nome).achados.length : null), [sonhos, podeLer, usuario, temLogin, id, nome]);
}

function LeituraSonhario({ e, livroE, imgLivro, obra, ir, irLivro, sortear, fechar, semLogin }) {
  const vizinhas = e.vizinhas.map((id) => porId[id]).filter(Boolean);
  const livroImg = imgLivro ? livroE : null;
  const [aba, setAba] = useState('sobre');
  useEffect(() => setAba('sobre'), [e.id]);
  const n = useContagem(e.id, e.nome);
  const abas = [['sobre', 'Sobre'], ...(livroE ? [['livro', 'No livro']] : []), ['sonhos', 'Seus sonhos' + (n ? ` · ${n}` : '')]];
  return (
    <article className="emo-leitura" style={{ '--c': e.cor }}>
      <figure style={{ background: tinta(livroImg ? livroImg.cor : e.cor, 10) }}>
        <div className="emo-figura-fixa">
          {livroImg
            ? <img src={livroImg.ilustracao} alt={'Ilustração de ' + livroImg.ilustrador + ' para ' + livroImg.nome} />
            : obra ? <Imagem e={e} obra={obra} className="emo-obra" />
              : <IlustraEmocao id={e.id} cor={e.cor} className="emo-ilustra-grande" titulo={'Ilustração para ' + e.nome} />}
          <figcaption>{livroImg ? `Ilustração de ${livroImg.ilustrador} · Emocionário` : obra ? <CreditoObra obra={obra} /> : `Família: ${e.familiaNome}`}</figcaption>
        </div>
      </figure>
      <div className="emo-texto">
        <div className="emo-texto-topo">
          <span className="rotulo">{e.familiaNome} · {e.n} de {DO_SONHARIO.length}</span>
          <button type="button" className="btn-icone" onClick={fechar} aria-label="Voltar às emoções"><Fechar size={16} /></button>
        </div>
        <h2 className="titulo-l" style={{ color: e.cor }}>{e.nome}</h2>
        <Abas abas={abas} aba={aba} setAba={setAba} cor={e.cor} />

        {aba === 'sobre' && (
          <div className="emo-aba">
            <p className="emo-lead">{semViuvas(e.oque)}</p>
            <section className="emo-caixa" style={{ background: tinta(e.cor, 6), borderColor: tinta(e.cor, 22) }}>
              <h3 style={{ color: e.cor }}>No corpo</h3>
              <p>{semViuvas(e.corpo)}</p>
            </section>
            <section className="emo-caixa" style={{ background: tinta(e.cor, 6), borderColor: tinta(e.cor, 22) }}>
              <h3 style={{ color: e.cor }}>Nos sonhos</h3>
              <p>{semViuvas(e.sonho)}</p>
            </section>
            <section className="emo-anotar" style={{ borderColor: tinta(e.cor, 40) }}>
              <span className="rotulo-forte" style={{ color: e.cor }}>Para anotar</span>
              <p>{semViuvas(e.pergunta)}</p>
              <Link className="btn btn-linha" to={semLogin ? '/' : '/app'}><Mic size={16} /> {semLogin ? 'Conhecer o Sonhário' : 'Registrar um sonho'}</Link>
            </section>
            {vizinhas.length > 0 && (
              <div className="emo-vizinhas">
                <span className="rotulo">Emoções vizinhas</span>
                <div>{vizinhas.map((v) => (
                  <button key={v.id} type="button" className="emo-chip" onClick={() => ir(v.id)} style={{ '--c': FAMILIAS[v.familia].cor }}><i />{v.nome}</button>
                ))}</div>
              </div>
            )}
          </div>
        )}

        {aba === 'livro' && livroE && (
          <div className="emo-aba">
            <TextoLivro paragrafos={livroE.paragrafos} cor={livroE.corTexto} ir={irLivro} />
            <span className="emo-card-autor">{livroE.nome !== e.nome ? `No livro, como “${livroE.nome}”. ` : ''}Cristina Núñez Pereira e Rafael R. Valcárcel · do seu arquivo</span>
          </div>
        )}

        {aba === 'sonhos' && <div className="emo-aba"><SeusSonhos id={e.id} nome={e.nome} cor={e.cor} /></div>}

        <Navegacao lista={DO_SONHARIO} e={e} ir={ir} sortear={sortear} />
      </div>
    </article>
  );
}

/* ---------- nuvem ---------- */

// Mede a largura disponível e distribui as emoções soltas (lib/nuvem.js).
function NuvemSolta({ itens, semente, tamanho, desenhar }) {
  const caixa = useRef(null);
  const [medida, setMedida] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = caixa.current;
    if (!el) return undefined;
    // Ocupa a largura da tela e quase toda a altura visível abaixo do cabeçalho.
    const medir = () => setMedida({ w: Math.round(el.clientWidth), h: Math.round(Math.max(460, Math.min(1000, window.innerHeight - 140))) });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    window.addEventListener('resize', medir);
    return () => { ro.disconnect(); window.removeEventListener('resize', medir); };
  }, []);
  const { w: largura, h: alturaTela } = medida;
  const celular = largura > 0 && largura < 560;
  const base = itens.map((e) => ({ e, tam: tamanho(e) }));
  // Escala os círculos para a nuvem encher a área (no celular, a altura cresce à vontade).
  const areaBase = base.reduce((t, x) => t + (x.tam + 26) ** 2, 0) || 1;
  const k = celular ? 0.86 : Math.min(2.3, Math.max(0.8, Math.sqrt((largura * alturaTela * 0.56) / areaBase)));
  const comTam = base.map(({ e, tam }) => ({ e, tam: Math.round(tam * k) }));
  const chave = comTam.map((x) => x.e.id + ':' + x.tam).join(',');
  const { pos, altura } = useMemo(
    () => arrumarNuvem(comTam.map(({ e, tam }) => ({ id: e.id, tam, rotulo: e.nome })), largura, semente, { folga: celular ? 5 : 12, letra: celular ? 6.6 : 7, altura: celular ? 0 : alturaTela }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chave, largura, alturaTela, semente],
  );
  return (
    <div className="emo-nuvem-larga">
      <div ref={caixa} className="emo-nuvem-solta" style={{ height: altura ? Math.max(altura + 8, celular ? 0 : alturaTela) : 400 }}>
        {largura > 0 && comTam.map(({ e, tam }) => {
          const p = pos[e.id];
          if (!p) return null;
          return <div key={e.id} className="emo-nuvem-item" style={{ left: p.x, top: p.y - tam / 2 }}>{desenhar(e, tam)}</div>;
        })}
      </div>
    </div>
  );
}

/* ---------- página ---------- */

// base: '/app/emocionario' dentro do app; '/emocionario' na página pública (sem conta).
export default function Emocionario({ base = '/app/emocionario' }) {
  const { avisar, usuario, temLogin, entrar, sonhos, podeLer } = useEstado();
  const semLogin = temLogin && !usuario;
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [livro, setLivro] = useState(undefined);
  const [naConta, setNaConta] = useState(false);
  const [erro, setErro] = useState('');
  const [lendo, setLendo] = useState(false);
  const [girando, setGirando] = useState(null);
  const [familia, setFamilia] = useState(null);
  const [semente] = useState(() => Math.floor(Math.random() * 1e9));
  const [menuImgs, setMenuImgs] = useState(false);
  const [imgsEscolha, setImgsEscolha] = useState(() => { try { return localStorage.getItem('sonhario:emocionario:imagens'); } catch { return null; } });
  // A nuvem é o padrão; quem escolher os cards fica com eles neste aparelho.
  const [compacto, setCompacto] = useState(() => { try { return localStorage.getItem('sonhario:emocionario:vista') !== 'cards'; } catch { return true; } });
  const mudarCompacto = (v) => { setCompacto(v); try { localStorage.setItem('sonhario:emocionario:vista', v ? 'nuvem' : 'cards'); } catch { /* sem armazenamento */ } };
  const topo = useRef(null);

  // Primeiro o aparelho; se não houver, a cópia da conta (e ela fica guardada aqui também).
  useEffect(() => {
    let vivo = true;
    (async () => {
      const local = await lerLivro();
      if (local && vivo) setLivro(local);
      const daConta = usuario ? await lerDaConta(usuario) : null;
      if (!vivo) return;
      setNaConta(!!daConta);
      if (!local && daConta) { setLivro(daConta); guardarLivro(daConta).catch(() => {}); }
      else if (!local) setLivro(null);
      // Importado antes, neste aparelho, sem cópia na conta: sobe agora.
      if (local && usuario && !daConta) guardarNaConta(usuario, local).then(() => vivo && setNaConta(true)).catch(() => {});
    })();
    return () => { vivo = false; };
  }, [usuario]);

  const temLivro = !!livro;
  const de = params.get('de') === 'sonhario' || !temLivro ? 'sonhario' : 'livro';
  const lista = de === 'livro' ? livro.emocoes : DO_SONHARIO;
  const atual = id ? lista.find((e) => e.id === id) : null;
  const contagem = useMemo(() => (podeLer && sonhos?.length ? contarPorEmocao(sonhos, lista.map((e) => e.id)) : {}), [podeLer, sonhos, lista]);
  const sufixo = de === 'sonhario' && temLivro ? '?de=sonhario' : '';
  // Imagens da aba Do Sonhário: obras de arte (padrão para quem não tem conta ou não tem o livro),
  // ilustrações do Emocionário (padrão para quem tem conta e o livro) ou o recorte do Sonhário.
  const padraoImg = temLivro && !semLogin ? 'livro' : 'arte';
  const imgs = imgsEscolha === 'livro' && !temLivro ? padraoImg : imgsEscolha || padraoImg;
  const obraDe = (eid) => (imgs === 'arte' ? OBRAS[eid] || null : null);
  const livroImgDe = (eid) => (imgs === 'livro' ? doLivro(livro, eid) : null);
  const mudarImgs = (v) => { setImgsEscolha(v); try { localStorage.setItem('sonhario:emocionario:imagens', v); } catch { /* sem armazenamento */ } };

  const ir = useCallback((alvo) => {
    navigate(base + '/' + alvo + sufixo);
    requestAnimationFrame(() => topo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [navigate, sufixo, base]);
  const fechar = useCallback(() => navigate(base + sufixo), [navigate, sufixo, base]);
  const trocar = (fonte) => navigate(base + (fonte === 'sonhario' && temLivro ? '?de=sonhario' : ''));

  const sortear = useCallback(() => {
    if (girando) return;
    const alvo = lista[Math.floor(Math.random() * lista.length)];
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { ir(alvo.id); return; }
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
  }, [lista, girando, ir]);

  useEffect(() => {
    if (!atual) return;
    const tecla = (ev) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey || /^(INPUT|TEXTAREA)$/.test(ev.target.tagName)) return;
      const i = lista.findIndex((x) => x.id === atual.id);
      if (ev.key === 'ArrowRight' && lista[i + 1]) ir(lista[i + 1].id);
      if (ev.key === 'ArrowLeft' && lista[i - 1]) ir(lista[i - 1].id);
      if (ev.key === 'Escape') fechar();
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [atual, lista, ir, fechar]);

  const importar = async (arquivo) => {
    if (!arquivo) return;
    setErro(''); setLendo(true);
    try {
      const novo = await lerArquivo(arquivo);
      await guardarLivro(novo);
      setLivro(novo);
      navigate(base + '');
      let nuvem = false;
      try { nuvem = await guardarNaConta(usuario, novo); } catch { /* fica só no aparelho */ }
      setNaConta(nuvem);
      avisar(`Livro aberto: ${novo.emocoes.length} emoções` + (nuvem ? ', guardado na sua conta.' : ', neste aparelho.'));
    } catch (e) {
      setErro(e.message || 'Não consegui ler o arquivo.');
    } finally { setLendo(false); }
  };

  const remover = async () => {
    await apagarLivro().catch(() => {});
    await apagarDaConta(usuario).catch(() => {});
    setLivro(null); setNaConta(false);
    navigate(base + '');
    avisar('Livro removido deste aparelho e da sua conta.');
  };

  if (livro === undefined) return <div className="emo-pagina"><p style={{ color: 'var(--muted)' }}>Carregando…</p></div>;

  const pedeLivro = !temLivro && params.get('de') === 'livro';

  return (
    <div className="emo-pagina" ref={topo}>
      <header className="emo-cabeca">
        <h1 className="emo-titulo">Emocionário</h1>
        {temLivro && (
          <div role="tablist" aria-label="Fonte das emoções" className="emo-fontes">
            <button type="button" role="tab" aria-selected={de === 'livro'} className={de === 'livro' ? 'ativa' : ''} onClick={() => navigate(base)}>Livro Emocionário</button>
            <button type="button" role="tab" aria-selected={de === 'sonhario'} className={de === 'sonhario' ? 'ativa' : ''} onClick={() => trocar('sonhario')}>Do Sonhário</button>
          </div>
        )}
        <div className="emo-ferramentas">
          {de === 'sonhario' && !pedeLivro && (
            <div className="emo-menu-imagens">
              <button type="button" className="emo-icone" aria-haspopup="menu" aria-expanded={menuImgs} onClick={() => setMenuImgs(!menuImgs)} title="Imagens das emoções" aria-label="Imagens das emoções"><IconeImagem size={15} /></button>
              {menuImgs && (
                <div role="menu" className="emo-menu">
                  <span className="emo-menu-rotulo">Imagens</span>
                  {[['arte', 'Obras de arte'], ...(temLivro ? [['livro', 'Ilustrações do Emocionário']] : []), ['recorte', 'Recortes do Sonhário']].map(([v, r]) => (
                    <button key={v} type="button" role="menuitemradio" aria-checked={imgs === v} onClick={() => { mudarImgs(v); setMenuImgs(false); }}>
                      <span>{r}</span>{imgs === v && <Ok size={14} />}
                    </button>
                  ))}
                  {!temLivro && (
                    <button type="button" role="menuitem" className="emo-menu-livro" onClick={() => { setMenuImgs(false); navigate(base + '?de=livro'); }}>
                      <span>Abrir meu arquivo do Emocionário</span><Importar size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          <div className="emo-modo" role="group" aria-label="Modo de ver">
            <button type="button" aria-pressed={compacto} onClick={() => mudarCompacto(true)} aria-label="Ver em nuvem" title="Nuvem"><Pontos size={15} /></button>
            <button type="button" aria-pressed={!compacto} onClick={() => mudarCompacto(false)} aria-label="Ver em cards" title="Cards"><Mural size={15} /></button>
          </div>
          <button type="button" className="btn btn-azul" onClick={sortear} disabled={!!girando}><Restaurar size={16} /> <span className="emo-sortear-txt">Sortear uma emoção</span></button>
        </div>
      </header>

      {pedeLivro ? <ImportarLivro importar={importar} lendo={lendo} erro={erro} voltar={() => navigate(base)} /> : (
        <>
          {girando && (
            <div className="emo-sorteio" aria-live="polite">
              {de === 'livro'
                ? <span className="emo-sorteio-img" style={{ background: tinta(girando.cor) }}><img src={girando.miniatura || girando.ilustracao} alt="" /></span>
                : <span className="emo-sorteio-img"><Imagem e={girando} livroE={livroImgDe(girando.id)} obra={obraDe(girando.id)} mini /></span>}
              <strong style={{ color: girando.corTexto }}>{girando.nome}</strong>
            </div>
          )}

          {atual && !girando && (de === 'livro'
            ? <LeituraLivro e={atual} livro={livro} ir={ir} sortear={sortear} fechar={fechar} />
            : <LeituraSonhario e={atual} livroE={doLivro(livro, atual.id)} imgLivro={imgs === 'livro'} obra={obraDe(atual.id)} ir={ir} irLivro={(alvo) => navigate(base + '/' + alvo)} sortear={sortear} fechar={fechar} semLogin={semLogin} />)}
          {id && !atual && <p style={{ color: 'var(--muted)' }}>Essa emoção não está nesta lista. <Link to={base}>Ver todas</Link></p>}

          <section aria-label="As emoções">
            {compacto ? (
              <NuvemSolta
                itens={embaralhar(de === 'livro' ? lista : lista.filter((e) => !familia || e.familia === familia), semente)}
                semente={semente}
                tamanho={(e) => Math.round(50 + sorte(semente, e.id) ** 2 * 56)}
                desenhar={(e, tam) => {
                  const livroE = de === 'livro' ? e : livroImgDe(e.id);
                  return (
                    <button type="button" className={'emo-mini flutua' + (atual?.id === e.id ? ' destaque' : '')} onClick={() => ir(e.id)} aria-label={'Ler sobre ' + e.nome}
                      style={{ '--c': e.cor, '--tam': tam + 'px', '--dur': (7 + sorte(semente + 3, e.id) * 6).toFixed(1) + 's', '--atraso': (-sorte(semente + 4, e.id) * 12).toFixed(1) + 's', '--amp': (0.7 + sorte(semente + 5, e.id) * 0.6).toFixed(2) }}>
                      <span className="emo-mini-img" style={{ background: tinta(e.cor) }}><Imagem e={e} livroE={livroE} obra={de === 'sonhario' ? obraDe(e.id) : null} mini /></span>
                      {contagem[e.id] > 0 && <span className="emo-mini-n" title={contagem[e.id] + ' sonhos seus com ' + e.nome.toLowerCase()}>{contagem[e.id]}</span>}
                      <span style={{ color: e.corTexto }}>{e.nome}</span>
                    </button>
                  );
                }}
              />
            ) : (
              <div className="emo-grade">
                {de === 'livro'
                  ? lista.map((e) => <CardLivro key={e.id} e={e} destaque={atual?.id === e.id} onClick={() => ir(e.id)} />)
                  : lista.filter((e) => !familia || e.familia === familia).map((e) => <CardSonhario key={e.id} e={e} livroE={livroImgDe(e.id)} obra={obraDe(e.id)} destaque={atual?.id === e.id} onClick={() => ir(e.id)} />)}
              </div>
            )}
            {de === 'sonhario' && (
              <div className="emo-familias" role="group" aria-label="Filtrar por família">
                <button type="button" className="emo-familia" aria-pressed={!familia} onClick={() => setFamilia(null)}>Todas</button>
                {Object.entries(FAMILIAS).map(([k, f]) => (
                  <button key={k} type="button" className="emo-familia" aria-pressed={familia === k} onClick={() => setFamilia(familia === k ? null : k)} style={{ '--c': f.cor }}>
                    <i style={{ background: f.cor }} />{f.nome}
                  </button>
                ))}
              </div>
            )}
          </section>

          <p className="emo-rodape">
            {semViuvas(de === 'livro'
              ? [`${lista.length} emoções`, livro.subtitulo, livro.autores?.join(' e ')].filter(Boolean).join(' · ')
              : `${lista.length} emoções · Dê nome ao que você sentiu no sonho: sorteie uma emoção e leia sobre ela.`)}
            <span> · Seção escondida do Sonhário</span>
          </p>

          {semLogin && (
            <div className="painel emo-convite">
              <div>
                <strong>{semViuvas('Anote o que você sentiu no sonho')}</strong>
                <p>{semViuvas('Crie sua conta no Sonhário para registrar seus sonhos ao acordar, anotar as emoções de cada um e levar tudo para a análise. O livro importado também passa a abrir em todos os seus aparelhos.')}</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="btn btn-azul" onClick={entrar}>Criar conta com Google</button>
                <Link className="btn btn-linha" to="/">Conhecer o Sonhário</Link>
              </div>
            </div>
          )}

          {de === 'livro' && <SobreOLivro livro={livro} remover={remover} naConta={naConta} />}
          {de === 'sonhario' && (
            <section className="painel emo-indica">
              <div>
                <span className="rotulo">Leitura indicada</span>
                <p><strong>Emocionário: diga o que você sente</strong>, de Cristina Núñez Pereira e Rafael R. Valcárcel (Sextante, 2018). {semViuvas('Um dicionário ilustrado de emoções, escrito para crianças e muito útil para adultos que querem dar nome ao que sentem.')}</p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <a className="btn btn-preto" href={amazon(ASIN_LIVRO)} target="_blank" rel="noopener noreferrer sponsored">Ver na Amazon</a>
                {!temLivro && <button type="button" className="btn btn-linha" onClick={() => navigate(base + '?de=livro')}><Importar size={16} /> Tenho o arquivo</button>}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
