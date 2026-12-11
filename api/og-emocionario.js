/* global Buffer */
// Imagem da prévia do link do Emocionário (WhatsApp etc.): 1200×630.
// GET /api/og-emocionario → nuvem de obras + marca e frase.
// GET /api/og-emocionario?e=medo → a obra daquela emoção, o nome e uma linha sobre ela.
// As obras são de domínio público (Cleveland Museum of Art, CC0); veja src/lib/obrasEmocao.js.
import { readFile } from 'node:fs/promises';
import { ImageResponse } from '@vercel/og';
import { LOGO_SVG } from './_convite.js';
import { OBRAS } from '../src/lib/obrasEmocao.js';
import { EMOCOES, FAMILIAS } from '../src/lib/emocoesSonhario.js';

const fonte = (arq) => readFile(new URL('./_fontes/' + arq, import.meta.url));
const h = (type, style, ...filhos) => {
  const children = filhos.filter((c) => c !== null && c !== undefined && c !== false);
  return { type, props: { style, children: children.length === 0 ? undefined : children.length === 1 ? children[0] : children } };
};
const img = (src, style) => ({ type: 'img', props: { src, style } });

async function comoDataUrl(url) {
  try {
    const r = await fetch(url);
    if (!r.ok) return '';
    return `data:${r.headers.get('content-type') || 'image/jpeg'};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch {
    return '';
  }
}

export async function GET(req) {
  try {
    const resposta = await desenhar(req);
    await resposta.clone().arrayBuffer();
    return resposta;
  } catch (e) {
    console.error('og-emocionario:', e);
    return Response.redirect(new URL('/icon-512.png', req.url), 302);
  }
}

// Nuvem da direita: emoção, centro (x, y) e raio. Tamanhos variados, como na página.
const NUVEM = [
  ['serenidade', 887, 102, 120], ['pavor', 1074, 186, 78], ['alegria', 1170, 352, 105],
  ['saudade', 835, 311, 88], ['euforia', 981, 430, 92], ['melancolia', 724, 200, 62],
  ['amor', 1119, 527, 70], ['timidez', 722, 425, 64], ['medo', 977, 280, 50],
  ['esperanca', 693, 311, 46], ['ternura', 837, 453, 46], ['alivio', 1199, 202, 40],
];

async function desenhar(req) {
  const id = new URL(req.url).searchParams.get('e') || '';
  const emocao = EMOCOES.find((x) => x.id === id);
  const [manrope400, manrope800, literata] = await Promise.all([
    fonte('manrope-latin-400-normal.woff'), fonte('manrope-latin-800-normal.woff'), fonte('literata-latin-400-italic.woff'),
  ]);
  const logo = 'data:image/svg+xml;base64,' + Buffer.from(LOGO_SVG).toString('base64');
  const arte = emocao ? await cardEmocao(emocao, logo) : await cardGeral(logo);
  return new ImageResponse(arte, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Manrope', data: manrope400, weight: 400, style: 'normal' },
      { name: 'Manrope', data: manrope800, weight: 800, style: 'normal' },
      { name: 'Literata', data: literata, weight: 400, style: 'italic' },
    ],
    headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=604800' },
  });
}

const marca = (logo) => h('div', { display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 800, color: '#1F2328' },
  img(logo, { width: 46, height: 46, borderRadius: 12 }), 'Sonhário');

async function cardGeral(logo) {
  const imagens = await Promise.all(NUVEM.map(([e]) => comoDataUrl(OBRAS[e].img)));
  return h('div', { width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#FFFFFF', fontFamily: 'Manrope', color: '#1F2328' },
    ...NUVEM.map(([e, x, y, r], i) => {
      const cor = FAMILIAS[EMOCOES.find((z) => z.id === e).familia].cor;
      return imagens[i]
        ? img(imagens[i], { position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 999, objectFit: 'cover' })
        : h('div', { position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 999, background: cor });
    }),
    h('div', { position: 'absolute', left: 80, top: 0, bottom: 0, width: 520, display: 'flex', flexDirection: 'column', justifyContent: 'center' },
      marca(logo),
      h('div', { fontSize: 92, fontWeight: 400, letterSpacing: '-0.045em', lineHeight: 1, marginTop: 40 }, 'Emocionário'),
      h('div', { display: 'flex', flexDirection: 'column', fontFamily: 'Literata', fontStyle: 'italic', fontSize: 44, lineHeight: 1.18, color: '#0257AA', marginTop: 22 },
        h('span', {}, 'O que você está'),
        h('span', {}, 'sentindo hoje?')),
      h('div', { fontSize: 25, lineHeight: 1.45, color: '#5B6570', marginTop: 30 }, '41 emoções, cada uma com uma obra de arte. Sorteie uma e dê nome ao que você sente.')));
}

async function cardEmocao(e, logo) {
  const obra = OBRAS[e.id];
  const cor = FAMILIAS[e.familia].cor;
  const foto = obra ? await comoDataUrl(obra.img) : '';
  const frase = e.oque.split(/(?<=\.)\s/)[0];
  return h('div', { width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 70, padding: '0 80px', background: '#FFFFFF', fontFamily: 'Manrope', color: '#1F2328' },
    foto
      ? img(foto, { width: 440, height: 440, borderRadius: 999, objectFit: 'cover', border: `12px solid ${cor}22` })
      : h('div', { width: 440, height: 440, borderRadius: 999, background: cor }),
    h('div', { display: 'flex', flexDirection: 'column', flex: 1 },
      marca(logo),
      h('div', { fontSize: 22, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#5B6570', marginTop: 36 }, 'Emocionário'),
      h('div', { fontSize: 104, fontWeight: 400, letterSpacing: '-0.045em', lineHeight: 1, color: cor, marginTop: 8 }, e.nome),
      h('div', { fontFamily: 'Literata', fontStyle: 'italic', fontSize: 34, lineHeight: 1.3, color: '#1F2328', marginTop: 22 }, frase),
      obra ? h('div', { fontSize: 19, color: '#9AA3AD', marginTop: 26 }, `${obra.artista}, ${obra.ano}`) : null));
}
