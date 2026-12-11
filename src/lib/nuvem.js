// Nuvem solta: distribui círculos de tamanhos variados numa área da largura dada, sem
// sobreposição e sem linhas nem colunas. Simulação simples: cada item é puxado para o centro
// (numa elipse da largura disponível) e empurra os vizinhos que encosta. Determinística para
// a mesma semente, então a nuvem só muda de uma visita para outra.

const aleatorio = (semente) => {
  let s = semente >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e6) / 1e6; };
};

// itens: [{ id, tam, rotulo }] → { pos: { [id]: { x, y } } (centro do círculo), altura }
export function arrumarNuvem(itens, largura, semente, { folga = 6, letra = 7, altura = 0 } = {}) {
  if (!itens.length || !largura) return { pos: {}, altura: 0 };
  const rnd = aleatorio(semente);
  // Cada emoção ocupa o círculo e o nome embaixo; a colisão usa um círculo que cobre os dois.
  const nos = itens.map((it) => {
    const larguraNome = it.rotulo.length * letra + 6;
    const w = Math.max(it.tam, larguraNome);
    const h = it.tam + 20;
    const raio = Math.sqrt((w / 2) ** 2 + (h / 2) ** 2) * 0.8;
    return { id: it.id, tam: it.tam, raio, dy: 10, x: 0, y: 0 };
  });
  const area = nos.reduce((t, n) => t + Math.PI * (n.raio + folga / 2) ** 2, 0);
  const alturaAlvo = altura || Math.max(area / largura / 0.62, 120);
  const cx = largura / 2, cy = alturaAlvo / 2;
  nos.forEach((n) => { n.x = cx + (rnd() - 0.5) * largura * 0.9; n.y = cy + (rnd() - 0.5) * alturaAlvo * 0.9; });

  for (let passo = 0; passo < 420; passo++) {
    const forca = 0.06 * (1 - passo / 420);
    for (const n of nos) {
      // Puxa para o centro, normalizado pela proporção da área: enche a largura toda.
      n.x += ((cx - n.x) / largura) * alturaAlvo * forca * 0.35;
      n.y += (cy - n.y) * forca;
    }
    for (let i = 0; i < nos.length; i++) {
      for (let j = i + 1; j < nos.length; j++) {
        const a = nos[i], b = nos[j];
        let dx = b.x - a.x, dy = b.y + b.dy - (a.y + a.dy);
        let d = Math.hypot(dx, dy);
        const min = a.raio + b.raio + folga;
        if (d < min) {
          if (d < 0.01) { dx = rnd() - 0.5; dy = rnd() - 0.5; d = Math.hypot(dx, dy); }
          const empurra = (min - d) / d / 2;
          a.x -= dx * empurra; a.y -= dy * empurra;
          b.x += dx * empurra; b.y += dy * empurra;
        }
      }
    }
    for (const n of nos) n.x = Math.min(largura - n.raio, Math.max(n.raio, n.x));
  }
  const topo = Math.min(...nos.map((n) => n.y + n.dy - n.raio));
  const base = Math.max(...nos.map((n) => n.y + n.dy + n.raio));
  const pos = {};
  nos.forEach((n) => { pos[n.id] = { x: n.x, y: n.y - topo }; });
  return { pos, altura: base - topo };
}
