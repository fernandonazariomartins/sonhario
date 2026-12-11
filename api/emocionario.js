// /emocionario e /emocionario/:id passam por aqui antes do app: o WhatsApp (e afins) só lê
// as meta tags do HTML. Devolve o index.html do app com título, texto e imagem do Emocionário.
import { escapar } from './_convite.js';
import { EMOCOES } from '../src/lib/emocoesSonhario.js';

export const config = { runtime: 'edge' };

export default async function handler(req) {
  const url = new URL(req.url);
  const id = url.searchParams.get('id') || '';
  const e = EMOCOES.find((x) => x.id === id);
  const origem = `${req.headers.get('x-forwarded-proto') || 'https'}://${req.headers.get('host') || url.host}`;

  const titulo = e ? `${e.nome} · Emocionário do Sonhário` : 'Emocionário · O que você está sentindo hoje?';
  const descricao = e
    ? e.oque.split(/(?<=\.)\s/)[0] + ' Leia sobre ela e veja em quais sonhos seus ela aparece.'
    : '41 emoções, cada uma com uma obra de arte. Sorteie uma, leia sobre ela e dê nome ao que você sente. No Sonhário.';
  // v: muda quando a arte muda, para o WhatsApp não reaproveitar a prévia antiga.
  const imagem = `${origem}/api/og-emocionario?v=3${e ? '&e=' + encodeURIComponent(e.id) : ''}`;
  const endereco = `${origem}/emocionario${e ? '/' + e.id : ''}`;

  const metas = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'Sonhário'],
    ['property', 'og:title', titulo],
    ['property', 'og:description', descricao],
    ['property', 'og:url', endereco],
    ['property', 'og:image', imagem],
    ['property', 'og:image:secure_url', imagem],
    ['property', 'og:image:type', 'image/png'],
    ['property', 'og:image:width', '1200'],
    ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', titulo],
    ['property', 'og:locale', 'pt_BR'],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', titulo],
    ['name', 'twitter:description', descricao],
    ['name', 'twitter:image', imagem],
  ].map(([a, k, v]) => `<meta ${a}="${k}" content="${escapar(v)}" />`).join('\n    ');

  let html;
  try {
    const r = await fetch(origem + '/index.html');
    if (!r.ok) throw new Error(String(r.status));
    html = await r.text();
  } catch {
    html = `<!doctype html><html lang="pt-BR"><head><meta charset="UTF-8" /><title>Sonhário</title><meta name="description" content="" /></head><body><p><a href="/emocionario">Abrir o Emocionário</a></p></body></html>`;
  }
  // Tira as meta og/twitter genéricas do app, se houver, para não competirem com estas.
  html = html
    .replace(/\s*<meta (property|name)="(og|twitter):[^>]*>/g, '')
    .replace(/<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${escapar(descricao)}" />`)
    .replace('</head>', `    ${metas}\n  </head>`);

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=600' },
  });
}
