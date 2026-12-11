// Emocionário: seção escondida, aberta digitando "emocionario" na busca do acervo.
// O livro (textos e ilustrações) NÃO faz parte do Sonhário: quem tem o próprio arquivo .html
// do Emocionário o importa, ele é lido aqui no navegador e fica guardado só neste aparelho
// (IndexedDB) e, com conta, numa cópia privada da própria conta (veja abaixo), para abrir
// em qualquer aparelho. O conteúdo do livro nunca entra no repositório nem fica público.
import { normalizar } from './coresTema.js';
import { supabase } from './supabase.js';

const PALAVRA = 'emocionario';
export const ehPalavraEmocionario = (texto) => normalizar(String(texto || '')).replace(/[^a-z]/g, '') === PALAVRA;

/* ---------- guardar no aparelho ---------- */
function abrir() {
  return new Promise((ok, erro) => {
    const req = indexedDB.open('sonhario-emocionario', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('livro');
    req.onsuccess = () => ok(req.result);
    req.onerror = () => erro(req.error);
  });
}
async function loja(modo, fn) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const tx = db.transaction('livro', modo);
    const req = fn(tx.objectStore('livro'));
    tx.oncomplete = () => ok(req && req.result);
    tx.onerror = () => erro(tx.error);
  });
}
export const lerLivro = () => loja('readonly', (s) => s.get('atual')).catch(() => null);
export const guardarLivro = (livro) => loja('readwrite', (s) => s.put(livro, 'atual'));
export const apagarLivro = () => loja('readwrite', (s) => s.delete('atual'));

/* ---------- cópia privada na conta ---------- */
// Bucket privado "emocionario", uma pasta por pessoa: só a própria conta lê e escreve.
const BUCKET = 'emocionario';
const caminho = (uid) => uid + '/livro.json';

export async function lerDaConta(usuario) {
  if (!usuario || !supabase?.storage) return null;
  const { data, error } = await supabase.storage.from(BUCKET).download(caminho(usuario.id));
  if (error || !data) return null;
  try { return JSON.parse(await data.text()); } catch { return null; }
}
export async function guardarNaConta(usuario, livro) {
  if (!usuario || !supabase?.storage) return false;
  const blob = new Blob([JSON.stringify(livro)], { type: 'application/json' });
  const { error } = await supabase.storage.from(BUCKET).upload(caminho(usuario.id), blob, { upsert: true, contentType: 'application/json' });
  if (error) throw error;
  return true;
}
export async function apagarDaConta(usuario) {
  if (!usuario || !supabase?.storage) return;
  await supabase.storage.from(BUCKET).remove([caminho(usuario.id)]);
}

/* ---------- ler o arquivo ---------- */
const limpo = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const variavel = (el, nome) => (el.getAttribute('style') || '').match(new RegExp('--' + nome + ':\\s*(#[0-9a-f]{3,8})', 'i'))?.[1];

// Um parágrafo vira uma lista de pedaços: texto, ligação para outra emoção ou o nome do livro.
function pedacos(p, ids) {
  const out = [];
  p.childNodes.forEach((n) => {
    if (n.nodeType === 3) { if (n.textContent) out.push({ t: n.textContent }); return; }
    if (n.nodeType !== 1) return;
    if (n.tagName === 'A') {
      const alvo = (n.getAttribute('href') || '').replace(/^#/, '');
      out.push(ids.has(alvo) ? { t: n.textContent, ir: alvo } : { t: n.textContent });
    } else if (n.tagName === 'IMG') {
      out.push({ t: n.getAttribute('alt') || '', livro: true });
    } else if (n.tagName === 'BR') {
      out.push({ t: '\n' });
    } else {
      out.push({ t: n.textContent, enfase: /^(EM|I|STRONG|B)$/.test(n.tagName) });
    }
  });
  return out;
}

function creditos(doc) {
  const sec = doc.querySelector('#creditos');
  // Um parágrafo por linha, para que um campo não engula o seguinte.
  const linhas = sec ? [...sec.querySelectorAll('p')].map((p) => limpo(p.textContent)) : [];
  const txt = linhas.join('\n');
  const pega = (re) => limpo(txt.match(re)?.[1]);
  const edicao = txt.match(/([A-ZÀ-Ú][\p{L} ]+):\s*([\p{L} ]+),\s*(\d{4})\./u);
  return {
    original: pega(/Título original:\s*([^\n]+)/),
    traducao: pega(/^tradução:\s*([^\n]+)/im),
    cidade: edicao?.[1] ? limpo(edicao[1]) : '',
    editora: edicao?.[2] ? limpo(edicao[2]) : '',
    ano: edicao?.[3] || '',
    isbn: pega(/ISBN\s*([\d-]+)/),
  };
}

export async function lerArquivo(arquivo) {
  const html = await arquivo.text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const secoes = [...doc.querySelectorAll('section.emo[id]')];
  if (secoes.length < 5) throw new Error('Este arquivo não parece ser o Emocionário: não encontrei as páginas das emoções.');
  const ids = new Set(secoes.map((s) => s.id));
  const miniaturas = {};
  doc.querySelectorAll('#sumario a.cell').forEach((a) => {
    const id = (a.getAttribute('href') || '').replace(/^#/, '');
    const img = a.querySelector('img')?.getAttribute('src');
    if (id && img) miniaturas[id] = img;
  });
  const emocoes = secoes.map((s, i) => {
    const fig = s.querySelector('figure');
    const legenda = limpo(fig?.querySelector('figcaption')?.textContent);
    const txt = s.querySelector('.txt');
    const paragrafos = [...(txt?.querySelectorAll('p') || [])].map((p) => ({ pergunta: p.classList.contains('q'), partes: pedacos(p, ids) }));
    return {
      id: s.id,
      n: Number(s.dataset.n) || i + 1,
      nome: limpo(txt?.querySelector('h2')?.textContent) || s.dataset.title || s.id,
      cor: s.dataset.c || variavel(s, 'c') || '#0257AA',
      corTexto: variavel(s, 'ct') || s.dataset.c || '#0257AA',
      ilustracao: fig?.querySelector('img')?.getAttribute('src') || '',
      proporcao: (() => { const im = fig?.querySelector('img'); const w = +im?.getAttribute('width'), h = +im?.getAttribute('height'); return w && h ? w / h : 1.3; })(),
      ilustrador: legenda.replace(/^Ilustração de\s*/i, ''),
      miniatura: miniaturas[s.id] || '',
      paragrafos,
    };
  });
  const capa = doc.querySelector('.cover');
  const autores = capa?.querySelector('.by') ? capa.querySelector('.by').innerHTML.split(/<br\s*\/?>/i).map((t) => limpo(t.replace(/<[^>]+>/g, ''))).filter(Boolean) : [];
  return {
    importadoEm: Date.now(),
    titulo: limpo(capa?.querySelector('h1')?.textContent) || 'Emocionário',
    subtitulo: limpo(capa?.querySelector('.sub')?.textContent),
    autores,
    capa: capa?.querySelector('img')?.getAttribute('src') || '',
    ...creditos(doc),
    emocoes,
  };
}
