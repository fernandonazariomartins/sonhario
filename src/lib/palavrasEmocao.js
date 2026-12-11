// Palavras que indicam cada emoção num relato de sonho. Cada uma casa com o começo de uma
// palavra do texto, sem acentos e sem maiúsculas ("assust" acha "assustado", "assustei").
// Serve para achar sonhos relacionados; não interpreta nada: só procura as palavras.
import { acharTrechos } from './busca.js';

export const PALAVRAS = {
  medo: ['medo', 'medos', 'amedront', 'assust', 'susto', 'temor', 'receio', 'com receio'],
  ansiedade: ['ansiedad', 'ansios', 'aflit', 'aflicao', 'nervos', 'agonia', 'agoniad', 'preocupad', 'preocupacao', 'atrasad'],
  pavor: ['pavor', 'apavor', 'panico', 'terror', 'aterroriz', 'pesadelo', 'horror', 'horroriz'],
  inseguranca: ['insegur', 'inseguranca', 'despreparad', 'sem saber o que fazer'],
  raiva: ['raiva', 'irad', 'furia', 'furios', 'odio', 'brav', 'enfurec', 'colera'],
  irritacao: ['irrit', 'impacien', 'incomod', 'saco cheio'],
  ressentimento: ['ressentiment', 'ressentid', 'rancor', 'magoad'],
  frustracao: ['frustr', 'nao conseguia', 'nao consegui', 'impossivel de'],
  inveja: ['inveja', 'invejos', 'invejei'],
  ciume: ['ciume', 'ciumes', 'ciument'],
  tristeza: ['triste', 'tristeza', 'chor', 'lagrima', 'deprimid'],
  saudade: ['saudade', 'saudos', 'sentia falta', 'senti falta'],
  melancolia: ['melancol', 'nostalgi'],
  solidao: ['sozinh', 'solidao', 'solitari', 'abandonad', 'isolad'],
  desamparo: ['desampar', 'indefes', 'perdid', 'sem ajuda', 'sem saida', 'desprotegid'],
  decepcao: ['decepcion', 'decepcao', 'desapont', 'desilus'],
  luto: ['luto', 'morreu', 'morte', 'morto', 'morta', 'falecid', 'enterro', 'velorio', 'funeral'],
  magoa: ['magoa', 'magoad', 'ferid', 'machuc'],
  alegria: ['alegr', 'feliz', 'felicidade', 'content', 'riso', 'rindo', 'sorri', 'diverti'],
  euforia: ['euforia', 'eufori', 'voava', 'voando', 'voei', 'extase'],
  alivio: ['alivi', 'alivio'],
  entusiasmo: ['entusiasm', 'empolg', 'animad', 'ansioso para'],
  esperanca: ['esperanc', 'esperanca', 'esperanços'],
  gratidao: ['gratidao', 'grato', 'grata', 'agradec', 'obrigad'],
  orgulho: ['orgulh', 'aplaus', 'premi', 'conquist'],
  vergonha: ['vergonh', 'envergonh', 'constrang', 'pelad', 'nua', 'humilh'],
  culpa: ['culpa', 'culpad', 'arrepend', 'remorso'],
  timidez: ['timid', 'timidez', 'acanhad'],
  espanto: ['espant', 'surpres', 'perplex', 'chocad', 'impression'],
  curiosidade: ['curios', 'curiosidade', 'explor', 'investig', 'descobr'],
  estranhamento: ['estranh', 'esquisit', 'bizarr', 'nao reconhec'],
  confusao: ['confus', 'confuso', 'nao entendia', 'nao sabia', 'baguncad'],
  nojo: ['nojo', 'nojent', 'repugn', 'asco', 'asquer', 'podre', 'vomit'],
  amor: ['amor', 'amava', 'apaixon', 'namor', 'beij'],
  ternura: ['ternura', 'carinh', 'delicad', 'fofo', 'fofa'],
  desejo: ['desej', 'queria muito', 'vontade de'],
  compaixao: ['compaix', 'pena de', 'empatia', 'consol'],
  admiracao: ['admir', 'encant', 'maravilh'],
  serenidade: ['seren', 'calma', 'tranquil', 'paz'],
  aceitacao: ['aceit', 'deixei ir', 'resignad'],
  tedio: ['tedio', 'entediad', 'chato', 'monoton'],
  // Só no livro Emocionário
  odio: ['odio', 'odiava', 'odeio'],
  tensao: ['tens', 'estress', 'pressao'],
  felicidade: ['feliz', 'felicidade'],
  remorso: ['remorso', 'arrepend'],
  hostilidade: ['hostil', 'brig', 'discut', 'agress', 'atac'],
  incompreensao: ['incompreend', 'nao me entend', 'ninguem entend', 'incompreensao'],
  expectativa: ['expectativa', 'esperava', 'aguard'],
  desalento: ['desalent', 'desanim', 'cansad', 'desist'],
  satisfacao: ['satisf', 'realizad'],
  prazer: ['prazer', 'prazeros', 'gostos', 'delicios'],
};
// Nomes do livro que correspondem a emoções do Sonhário.
PALAVRAS.perplexidade = PALAVRAS.espanto;
PALAVRAS.aversao = PALAVRAS.nojo;

const norm = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// Sonhos (e anotações) em que aparece alguma palavra da emoção, do mais recente para o mais antigo.
export function sonhosDaEmocao(sonhos, id, nome) {
  const termos = [...new Set([...(PALAVRAS[id] || []), nome || ''].map((t) => norm(t).trim()).filter(Boolean))];
  const achados = [];
  for (const s of sonhos || []) {
    const temas = (s.temas || []).join(' · ');
    const noTitulo = acharTrechos(s.titulo || '', termos);
    const noTexto = acharTrechos(s.texto || '', termos);
    const nosTemas = acharTrechos(temas, termos);
    const total = noTitulo.length + noTexto.length + nosTemas.length;
    if (!total) continue;
    let trecho = '';
    if (noTexto.length) {
      const [a, b] = noTexto[0];
      const ini = Math.max(0, a - 70), fim = Math.min(s.texto.length, b + 90);
      trecho = (ini > 0 ? '…' : '') + s.texto.slice(ini, fim).replace(/\s+/g, ' ').trim() + (fim < s.texto.length ? '…' : '');
    }
    achados.push({ s, total, trecho });
  }
  achados.sort((x, y) => String(y.s.sonhado_em || '').localeCompare(String(x.s.sonhado_em || '')));
  return { termos, achados };
}

// Quantos sonhos têm cada emoção, para a nuvem. Normaliza cada sonho uma vez só.
const LETRA = /[\p{L}\p{N}]/u;
export function contarPorEmocao(sonhos, ids) {
  const textos = (sonhos || []).map((s) => ' ' + norm([s.titulo, s.texto, (s.temas || []).join(' ')].filter(Boolean).join(' ')).replace(/\s+/g, ' '));
  const conta = {};
  for (const id of ids) {
    const termos = (PALAVRAS[id] || [id]).map((t) => norm(t).trim());
    let n = 0;
    for (const t of textos) {
      if (termos.some((termo) => { let i = t.indexOf(termo); while (i !== -1) { if (!LETRA.test(t[i - 1])) return true; i = t.indexOf(termo, i + 1); } return false; })) n++;
    }
    conta[id] = n;
  }
  return conta;
}
