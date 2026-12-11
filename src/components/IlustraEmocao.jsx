// Ilustrações das emoções do Sonhário, em recorte: objetos físicos meio abstratos, em formas
// chapadas, com uma sombra curta por baixo, como papel cortado e colado.
// Cada desenho usa a paleta da família (lib/emocoesSonhario.js). Quadro de 200 × 150.
import { Children, cloneElement, isValidElement } from 'react';

const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

export function paleta(cor) {
  return {
    fundo: mix(cor, '#ffffff', 0.86),
    claro: mix(cor, '#ffffff', 0.62),
    meio: mix(cor, '#ffffff', 0.3),
    base: cor,
    escuro: mix(cor, '#000000', 0.32),
    papel: '#F7F3EC',
    quente: '#E7B96A',
    sombra: mix(cor, '#000000', 0.55),
  };
}

// Desenha as formas duas vezes: a sombra (deslocada, translúcida) e a forma.
function Recorte({ p, children }) {
  const sombra = Children.map(children, (c) => {
    if (!isValidElement(c) || c.props['data-sem-sombra']) return null;
    const extra = { key: undefined, opacity: 0.16 };
    if (c.props.fill && c.props.fill !== 'none') extra.fill = p.sombra;
    if (c.props.stroke) extra.stroke = p.sombra;
    return cloneElement(c, extra);
  });
  return (
    <>
      <g transform="translate(2.5 3)">{sombra}</g>
      {children}
    </>
  );
}

const D = {
  medo: (p) => <>
    <path d="M58 150V70a42 42 0 0 1 84 0v80z" fill={p.base} />
    <path d="M90 150V82a10 10 0 0 1 20 0v68z" fill={p.escuro} />
    <path d="M0 150h96l-70-18z" fill={p.claro} />
    <rect x="96" y="112" width="9" height="38" fill={p.papel} />
    <circle cx="100.5" cy="104" r="7" fill={p.papel} />
    <circle cx="164" cy="30" r="9" fill={p.papel} />
  </>,
  ansiedade: (p) => <>
    <g transform="rotate(-12 100 78)">
      <rect x="66" y="22" width="68" height="9" rx="3" fill={p.escuro} />
      <rect x="66" y="125" width="68" height="9" rx="3" fill={p.escuro} />
      <path d="M74 31h52c0 28-22 34-22 47s22 19 22 47H74c0-28 22-34 22-47S74 59 74 31z" fill={p.claro} />
      <path d="M82 40h36c-4 14-14 20-18 30-4-10-14-16-18-30z" fill={p.base} />
      <path d="M80 125c4-14 12-20 20-22 8 2 16 8 20 22z" fill={p.base} />
      <rect x="98.5" y="72" width="3" height="32" fill={p.base} />
    </g>
  </>,
  pavor: (p) => <>
    <path d="M0 150V60C30 20 90 8 140 22c30 8 50 30 60 50v78z" fill={p.escuro} />
    <path d="M30 150c4-40 30-70 70-76 40 6 64 36 70 76z" fill={p.base} />
    <circle cx="100" cy="128" r="10" fill={p.papel} />
    <path d="M94 150v-14h12v14z" fill={p.papel} />
  </>,
  inseguranca: (p) => <>
    <rect x="20" y="138" width="160" height="12" fill={p.claro} />
    <ellipse cx="100" cy="126" rx="44" ry="13" fill={p.escuro} />
    <ellipse cx="94" cy="100" rx="30" ry="12" fill={p.base} transform="rotate(-6 94 100)" />
    <ellipse cx="108" cy="78" rx="22" ry="10" fill={p.meio} transform="rotate(10 108 78)" />
    <ellipse cx="98" cy="58" rx="15" ry="8" fill={p.base} transform="rotate(-16 98 58)" />
    <circle cx="112" cy="40" r="8" fill={p.papel} />
  </>,
  raiva: (p) => <>
    <rect x="94" y="60" width="12" height="80" rx="3" fill={p.papel} transform="rotate(14 100 100)" />
    <ellipse cx="88" cy="58" rx="10" ry="12" fill={p.escuro} transform="rotate(14 88 58)" />
    <path d="M86 48c-18-12-10-34 2-44 0 12 12 14 14 26 10-6 8-18 6-22 14 10 16 32 0 42z" fill={p.base} />
    <path d="M90 44c-6-8-2-16 4-20 0 6 6 8 6 14 4-2 4-6 4-8 4 6 2 14-4 16z" fill={p.quente} />
    <rect x="0" y="138" width="200" height="12" fill={p.claro} />
  </>,
  irritacao: (p) => <>
    <rect x="20" y="96" width="160" height="40" rx="18" fill={p.claro} />
    <rect x="30" y="86" width="140" height="22" rx="10" fill={p.meio} />
    <path d="M100 30l10 50H90z" fill={p.escuro} />
    <circle cx="100" cy="30" r="10" fill={p.base} />
    <path d="M60 60l6-10M140 60l-6-10M48 76l-10-4M152 76l10-4" stroke={p.base} strokeWidth="4" strokeLinecap="round" fill="none" />
  </>,
  ressentimento: (p) => <>
    <rect x="0" y="66" width="70" height="14" rx="7" fill={p.base} />
    <rect x="130" y="66" width="70" height="14" rx="7" fill={p.base} />
    <circle cx="100" cy="73" r="30" fill={p.escuro} />
    <path d="M78 60c14-8 30-8 44 4M76 86c16 8 32 6 46-6" stroke={p.base} strokeWidth="8" fill="none" strokeLinecap="round" />
    <circle cx="100" cy="73" r="8" fill={p.meio} />
  </>,
  frustracao: (p) => <>
    <rect x="96" y="46" width="64" height="68" rx="10" fill={p.base} />
    <path d="M108 46V32a20 20 0 0 1 40 0v14" stroke={p.escuro} strokeWidth="9" fill="none" />
    <circle cx="128" cy="74" r="7" fill={p.escuro} />
    <rect x="125" y="78" width="6" height="18" fill={p.escuro} />
    <circle cx="44" cy="94" r="16" fill={p.quente} />
    <circle cx="44" cy="94" r="6" fill={p.fundo} />
    <rect x="58" y="90" width="34" height="8" fill={p.quente} transform="rotate(-18 58 94)" />
    <rect x="78" y="94" width="6" height="10" fill={p.quente} transform="rotate(-18 58 94)" />
  </>,
  inveja: (p) => <>
    <rect x="20" y="40" width="70" height="100" fill={p.meio} />
    <rect x="34" y="56" width="42" height="40" fill={p.escuro} />
    <rect x="110" y="20" width="76" height="120" fill={p.base} />
    <rect x="124" y="36" width="48" height="46" fill={p.quente} />
    <path d="M148 36v46M124 59h48" stroke={p.base} strokeWidth="4" />
    <rect x="0" y="138" width="200" height="12" fill={p.claro} />
  </>,
  ciume: (p) => <>
    <rect x="0" y="136" width="200" height="14" fill={p.claro} />
    <path d="M32 136V72h24v40h24v24" fill="none" stroke={p.base} strokeWidth="7" strokeLinejoin="round" />
    <path d="M168 136V72h-24v40h-24v24" fill="none" stroke={p.base} strokeWidth="7" strokeLinejoin="round" />
    <path d="M86 40v50h20v-50z" fill={p.escuro} transform="rotate(-24 96 90)" />
    <circle cx="80" cy="34" r="10" fill={p.escuro} />
  </>,
  tristeza: (p) => <>
    <path d="M100 20c-36 0-56 26-58 46h116c-2-20-22-46-58-46z" fill={p.base} />
    <path d="M42 66c8-8 18-8 29 0 9-8 20-8 29 0 9-8 20-8 29 0 11-8 21-8 29 0z" fill={p.escuro} />
    <path d="M100 66v58a10 10 0 0 1-20 0" stroke={p.escuro} strokeWidth="6" fill="none" strokeLinecap="round" />
    {[[30, 92], [56, 112], [150, 96], [170, 124], [126, 132]].map(([x, y], i) => <path key={i} d={`M${x} ${y}c-4 6-4 10 0 12 4-2 4-6 0-12z`} fill={p.meio} />)}
  </>,
  saudade: (p) => <>
    <circle cx="100" cy="102" r="34" fill={p.quente} />
    <rect x="0" y="102" width="200" height="48" fill={p.base} />
    <path d="M0 124c50-14 120 14 200-6v32H0z" fill={p.escuro} />
    <rect x="118" y="70" width="34" height="5" fill={p.escuro} />
    <rect x="144" y="75" width="5" height="28" fill={p.escuro} />
    <rect x="121" y="75" width="5" height="28" fill={p.escuro} />
    <rect x="120" y="44" width="5" height="28" fill={p.escuro} />
  </>,
  melancolia: (p) => <>
    <rect x="44" y="14" width="112" height="112" fill={p.escuro} />
    <rect x="52" y="22" width="96" height="96" fill={p.claro} />
    <path d="M100 22v96M52 70h96" stroke={p.escuro} strokeWidth="5" />
    {[64, 82, 116, 134].map((x, i) => <path key={i} d={`M${x} ${30 + i * 6}l-6 22`} stroke={p.meio} strokeWidth="3" strokeLinecap="round" fill="none" />)}
    <rect x="36" y="126" width="128" height="8" fill={p.base} />
    <path d="M76 126h22l-4-18H80z" fill={p.base} />
    <path d="M87 108c-2-14-16-14-22-8 10 0 14 4 20 10M88 108c2-12 14-16 20-10-8 0-12 4-18 12" fill={p.meio} />
  </>,
  solidao: (p) => <>
    <path d="M0 100h200v50H0z" fill={p.claro} />
    <path d="M0 100L60 0h80l60 100z" fill={p.fundo} data-sem-sombra />
    <path d="M60 0v0L0 100V0zM140 0l60 100V0z" fill={p.meio} />
    <rect x="92" y="78" width="22" height="4" fill={p.escuro} />
    <rect x="109" y="56" width="4" height="40" fill={p.escuro} />
    <rect x="92" y="82" width="4" height="16" fill={p.escuro} />
    <ellipse cx="102" cy="100" rx="18" ry="3" fill={p.base} opacity="0.4" data-sem-sombra />
  </>,
  desamparo: (p) => <>
    <path d="M0 96c30-20 50 10 80-6s50-30 80-10 30 10 40 6v64H0z" fill={p.base} />
    <path d="M0 118c30-12 60 8 100-4s70-8 100 2v34H0z" fill={p.escuro} />
    <path d="M84 84h34l-6 10H90z" fill={p.papel} transform="rotate(-14 100 90)" />
    <path d="M100 82V60l14 20z" fill={p.papel} transform="rotate(-14 100 90)" />
    <circle cx="160" cy="32" r="12" fill={p.claro} />
  </>,
  decepcao: (p) => <>
    <rect x="58" y="70" width="84" height="64" fill={p.base} />
    <rect x="94" y="70" width="12" height="64" fill={p.quente} />
    <rect x="58" y="70" width="84" height="12" fill={p.escuro} opacity="0.5" />
    <rect x="128" y="28" width="66" height="18" fill={p.meio} transform="rotate(24 160 37)" />
    <rect x="156" y="24" width="10" height="20" fill={p.quente} transform="rotate(24 160 37)" />
    <rect x="0" y="134" width="200" height="16" fill={p.claro} />
  </>,
  luto: (p) => <>
    <rect x="80" y="58" width="40" height="80" rx="3" fill={p.papel} />
    <path d="M80 70c6 2 8 10 6 18-2-4-6-6-6-6zM120 64c-4 4-4 12-2 16 2-2 2-8 2-8z" fill={p.claro} />
    <rect x="98" y="46" width="4" height="12" fill={p.escuro} />
    <path d="M100 14c-10 14-10 26 0 32 10-6 10-18 0-32z" fill={p.quente} />
    <rect x="60" y="136" width="80" height="8" rx="4" fill={p.base} />
  </>,
  magoa: (p) => <>
    <path d="M56 50h80v40a40 40 0 0 1-80 0z" fill={p.base} />
    <path d="M136 62h10a16 16 0 0 1 0 32h-8" stroke={p.base} strokeWidth="7" fill="none" />
    <path d="M96 50l-8 22 12 10-10 24" stroke={p.fundo} strokeWidth="4" fill="none" strokeLinejoin="round" data-sem-sombra />
    <ellipse cx="96" cy="136" rx="60" ry="8" fill={p.claro} />
  </>,
  alegria: (p) => <>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <circle key={a} cx={100 + 46 * Math.cos(a * Math.PI / 180)} cy={75 + 46 * Math.sin(a * Math.PI / 180)} r="13" fill={p.meio} />)}
    <circle cx="100" cy="75" r="30" fill={p.base} />
    <rect x="18" y="18" width="9" height="9" fill="#B4515A" transform="rotate(20 22 22)" />
    <rect x="172" y="124" width="9" height="9" fill="#0257AA" transform="rotate(-15 176 128)" />
    <rect x="176" y="22" width="7" height="7" fill="#2D7F7A" />
  </>,
  euforia: (p) => <>
    {[[62, 52, 24, p.base], [104, 36, 28, p.quente], [146, 58, 22, '#B4515A']].map(([x, y, r, c], i) => <ellipse key={i} cx={x} cy={y} rx={r * 0.86} ry={r} fill={c} />)}
    <path d="M62 76c6 20-6 40 20 70M104 64c-6 30 8 50-6 86M146 80c-8 24 6 40-12 70" stroke={p.escuro} strokeWidth="2" fill="none" />
  </>,
  alivio: (p) => <>
    <rect x="34" y="16" width="132" height="122" fill={p.escuro} />
    <rect x="42" y="24" width="116" height="114" fill={p.claro} />
    <circle cx="124" cy="62" r="18" fill={p.quente} />
    <path d="M42 24c30 20 20 60 46 90 6 8-8 24-46 24z" fill={p.papel} />
    <path d="M158 24c-18 30-10 60-30 80 10 10 20 20 30 34z" fill={p.meio} />
  </>,
  entusiasmo: (p) => <>
    <path d="M24 120c40-6 60-40 90-56" stroke={p.meio} strokeWidth="3" strokeDasharray="2 8" strokeLinecap="round" fill="none" data-sem-sombra />
    <path d="M110 70l76-46-30 74-14-22z" fill={p.papel} />
    <path d="M110 70l32 6 44-52z" fill={p.base} />
    <path d="M142 76l0 0 14 22 30-74z" fill={p.escuro} />
  </>,
  esperanca: (p) => <>
    <path d="M30 150c10-30 40-40 70-40s60 10 70 40z" fill={p.escuro} />
    <path d="M100 112V60" stroke={p.base} strokeWidth="6" strokeLinecap="round" />
    <path d="M100 80c-4-22-26-28-40-22 8 18 22 26 40 22z" fill={p.base} />
    <path d="M100 66c4-22 26-30 42-22-8 20-24 28-42 22z" fill={p.meio} />
    <circle cx="160" cy="30" r="14" fill={p.quente} />
  </>,
  gratidao: (p) => <>
    <path d="M30 96c20 30 120 30 140 0l-6-10c-30 18-98 18-128 0z" fill={p.base} />
    <path d="M36 86c-8-12-4-20 6-18M164 86c8-12 4-20-6-18" stroke={p.base} strokeWidth="8" fill="none" strokeLinecap="round" />
    <circle cx="100" cy="70" r="22" fill={p.quente} />
    <path d="M100 48c2-10 10-14 16-12-2 8-8 12-16 12z" fill="#2D7F7A" />
  </>,
  orgulho: (p) => <>
    <path d="M86 70l-14 64 18-10 10 16 6-70zM114 70l14 64-18-10-10 16-6-70z" fill={p.base} />
    <circle cx="100" cy="56" r="34" fill={p.quente} />
    <circle cx="100" cy="56" r="24" fill={p.meio} />
    <path d="M100 40l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill={p.papel} />
  </>,
  vergonha: (p) => <>
    <rect x="20" y="10" width="160" height="8" rx="4" fill={p.escuro} />
    <path d="M24 18h60c-4 40 6 80-6 122H24z" fill={p.base} />
    <path d="M176 18h-48c6 40-8 70 2 122h46z" fill={p.meio} />
    <circle cx="104" cy="72" r="14" fill={p.claro} />
    <path d="M88 140c0-30 6-50 16-52 10 2 16 22 16 52z" fill={p.claro} />
  </>,
  culpa: (p) => <>
    <rect x="0" y="130" width="200" height="20" fill={p.claro} />
    <path d="M70 130l6-36 22-4 6 40z" fill={p.base} />
    <path d="M110 130l2-22 26 6-4 16z" fill={p.base} />
    <path d="M80 94l-6-22 24-8 4 26z" fill={p.escuro} />
    <path d="M146 128l10-14 14 8-6 8z" fill={p.meio} />
    <path d="M40 126l12-10 6 12z" fill={p.meio} />
  </>,
  timidez: (p) => <>
    <rect x="0" y="126" width="200" height="24" fill={p.claro} />
    <path d="M60 126a44 44 0 1 1 88 0z" fill={p.base} />
    <path d="M104 126a24 24 0 1 1 0-48 14 14 0 1 1 0 28" stroke={p.escuro} strokeWidth="6" fill="none" />
    <circle cx="54" cy="120" r="7" fill={p.meio} />
  </>,
  espanto: (p) => <>
    <rect x="56" y="96" width="88" height="46" fill={p.base} />
    <path d="M56 96l-20-20h40zM144 96l20-20h-40z" fill={p.escuro} />
    <path d="M100 96c-12-6 12-12 0-18s12-12 0-18" stroke={p.escuro} strokeWidth="4" fill="none" />
    <circle cx="100" cy="40" r="20" fill={p.quente} />
    <circle cx="93" cy="38" r="3" fill={p.escuro} /><circle cx="107" cy="38" r="3" fill={p.escuro} />
    <circle cx="100" cy="48" r="4" fill={p.escuro} />
  </>,
  curiosidade: (p) => <>
    <circle cx="84" cy="66" r="40" fill={p.escuro} />
    <circle cx="84" cy="66" r="30" fill={p.claro} />
    <circle cx="74" cy="56" r="8" fill={p.papel} />
    <rect x="118" y="96" width="56" height="16" rx="8" fill={p.base} transform="rotate(40 118 104)" />
  </>,
  estranhamento: (p) => <>
    <rect x="0" y="134" width="200" height="16" fill={p.claro} />
    <rect x="56" y="64" width="88" height="70" fill={p.base} />
    <path d="M50 64h100l-50-46z" fill={p.escuro} transform="rotate(180 100 41)" />
    <rect x="70" y="80" width="22" height="26" fill={p.quente} />
    <rect x="114" y="104" width="18" height="30" fill={p.escuro} transform="rotate(12 123 119)" />
  </>,
  confusao: (p) => <>
    <circle cx="100" cy="76" r="42" fill={p.base} />
    <path d="M66 52c30 10 50 40 62 62M60 84c30-20 60-24 82-12M84 38c0 30 20 60 46 74M74 112c10-30 40-60 62-62" stroke={p.meio} strokeWidth="4" fill="none" strokeLinecap="round" data-sem-sombra />
    <path d="M140 92c20 6 20 30 40 40" stroke={p.base} strokeWidth="4" fill="none" strokeLinecap="round" />
  </>,
  nojo: (p) => <>
    <path d="M78 34c18 6 30 6 44 0-2 14-12 20-12 40s10 26 12 40c-14-6-26-6-44 0 2-14 12-20 12-40s-10-26-12-40z" fill={p.papel} />
    <path d="M74 30c2 12 14 16 26 16s24-4 26-16c-8 4-18 6-26 6s-18-2-26-6zM74 118c2-12 14-16 26-16s24 4 26 16c-8-4-18-6-26-6s-18 2-26 6z" fill={p.base} />
    <circle cx="92" cy="66" r="6" fill={p.escuro} /><circle cx="106" cy="86" r="4" fill={p.escuro} />
    <rect x="98" y="12" width="4" height="18" fill={p.escuro} />
    <circle cx="146" cy="40" r="3.5" fill={p.escuro} /><circle cx="156" cy="52" r="2.5" fill={p.escuro} /><circle cx="48" cy="66" r="3" fill={p.escuro} />
    <ellipse cx="100" cy="138" rx="44" ry="6" fill={p.claro} />
  </>,
  amor: (p) => <>
    <circle cx="80" cy="76" r="40" fill={p.base} />
    <circle cx="120" cy="76" r="40" fill={p.meio} opacity="0.9" />
    <path d="M100 42a40 40 0 0 1 0 68 40 40 0 0 1 0-68z" fill={p.escuro} data-sem-sombra />
  </>,
  ternura: (p) => <>
    <path d="M36 92c10 40 118 40 128 0z" fill={p.quente} />
    <path d="M36 92c20-8 36 4 50-4s30 6 46-2 24 4 32 6" stroke="#B8893A" strokeWidth="4" fill="none" />
    <ellipse cx="82" cy="84" rx="14" ry="18" fill={p.papel} />
    <ellipse cx="106" cy="80" rx="14" ry="18" fill={p.claro} />
    <ellipse cx="128" cy="86" rx="12" ry="16" fill={p.papel} />
  </>,
  desejo: (p) => <>
    <path d="M40 0c20 30 60 40 120 30" stroke={p.escuro} strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M128 34c0 20-6 36-10 50M128 34c4 20 14 36 22 46" stroke={p.escuro} strokeWidth="3" fill="none" />
    <circle cx="118" cy="92" r="14" fill={p.base} />
    <circle cx="150" cy="88" r="14" fill={p.base} />
    <path d="M126 34c10-10 24-8 30 0-12 6-22 6-30 0z" fill="#2D7F7A" />
    <path d="M40 150c0-16 6-30 16-34 4 8 4 20 0 34z" fill={p.meio} />
  </>,
  compaixao: (p) => <>
    <path d="M100 26c-40 0-62 28-64 50h128c-2-22-24-50-64-50z" fill={p.base} />
    <path d="M100 76v40" stroke={p.escuro} strokeWidth="5" />
    <circle cx="100" cy="122" r="16" fill={p.quente} />
    {[[30, 100], [170, 110], [20, 130], [180, 136]].map(([x, y], i) => <path key={i} d={`M${x} ${y}c-4 6-4 10 0 12 4-2 4-6 0-12z`} fill={p.meio} />)}
  </>,
  admiracao: (p) => <>
    <path d="M10 150L90 30l40 50 26-24 44 94z" fill={p.base} />
    <path d="M90 30l-16 24 12-4 10 10 6-12z" fill={p.papel} />
    <circle cx="40" cy="132" r="5" fill={p.escuro} />
    <rect x="37.5" y="136" width="5" height="14" fill={p.escuro} />
    <circle cx="164" cy="24" r="10" fill={p.quente} />
  </>,
  serenidade: (p) => <>
    <rect x="0" y="86" width="200" height="64" fill={p.meio} />
    <circle cx="100" cy="50" r="22" fill={p.papel} />
    <ellipse cx="100" cy="112" rx="18" ry="5" fill={p.papel} opacity="0.8" />
    <path d="M70 124h60M84 134h32" stroke={p.claro} strokeWidth="3" strokeLinecap="round" data-sem-sombra />
    <rect x="0" y="82" width="200" height="6" fill={p.base} />
  </>,
  aceitacao: (p) => <>
    <path d="M60 6c30 10 60 4 90 12" stroke={p.escuro} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M100 70c-20-20-12-44 10-50 16 20 10 44-10 50z" fill={p.quente} transform="rotate(30 104 46)" />
    <path d="M86 90c10 10 24 14 36 10" stroke={p.meio} strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" fill="none" data-sem-sombra />
    <ellipse cx="120" cy="138" rx="50" ry="8" fill={p.claro} />
  </>,
  tedio: (p) => <>
    <circle cx="100" cy="72" r="50" fill={p.base} />
    <circle cx="100" cy="72" r="40" fill={p.papel} />
    <path d="M100 72V40M100 72l20 10" stroke={p.escuro} strokeWidth="5" strokeLinecap="round" />
    <circle cx="100" cy="72" r="5" fill={p.escuro} />
    <path d="M92 122c2 10 0 16-4 22h24c-4-6-6-12-4-22" fill={p.base} />
  </>,
};

export default function IlustraEmocao({ id, cor, className, titulo }) {
  const p = paleta(cor);
  const desenho = D[id];
  return (
    <svg viewBox="0 0 200 150" className={className} role={titulo ? 'img' : undefined} aria-hidden={titulo ? undefined : 'true'} aria-label={titulo} preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="150" fill={p.fundo} />
      {desenho ? <Recorte p={p}>{desenho(p).props.children}</Recorte> : <circle cx="100" cy="75" r="36" fill={p.base} />}
    </svg>
  );
}

export const temIlustracao = (id) => !!D[id];
