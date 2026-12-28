// Insights: padrões do acervo, com nomes da psicologia analítica.
// Nada aqui interpreta sonhos: só conta o que se repete, some e volta.
// Só aparece o insight que tem algo a mostrar no acervo de cada pessoa.
import { normalizar, singular, ehSimbolo } from './coresTema.js';
import { ehAnotacao } from './sonhos.js';

const DIA = 864e5;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const SEMANA = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'];
const SEMANA_CURTA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

function tempo(ms) {
  const d = Math.round(ms / DIA);
  if (d < 45) return d + ' dias';
  const m = Math.round(d / 30);
  if (m < 18) return m + (m === 1 ? ' mês' : ' meses');
  const a = Math.round(d / 365);
  return a + (a === 1 ? ' ano' : ' anos');
}
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
const dataDe = (ms) => { const d = new Date(ms); return d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); };
const mesAno = (ms) => { const d = new Date(ms); return MESES[d.getMonth()] + ' ' + d.getFullYear(); };
const refSonho = (s) => ({ id: s.id, titulo: s.titulo?.trim() || '' });

// Estações no hemisfério sul.
const ESTACAO = (mes) => (mes === 11 || mes <= 1 ? 'verão' : mes <= 4 ? 'outono' : mes <= 7 ? 'inverno' : 'primavera');

// Figuras e lugares que costumam aparecer nos relatos (sem acento, no singular).
const FIGURAS = 'mae pai irma irmao avo filho filha crianca bebe menino menina homem mulher amigo amiga namorado namorada marido esposa ex chefe colega professor professora desconhecido estranho policial medico velho velha tio tia primo prima'.split(' ');
const LUGARES = 'casa apartamento quarto sala cozinha banheiro porao sotao escada elevador predio escola faculdade universidade trabalho escritorio igreja hospital rua estrada avenida cidade praia mar rio lago piscina floresta mata montanha fazenda sitio aeroporto aviao carro onibus trem metro barco shopping loja mercado festa hotel cemiterio'.split(' ');

// Nome, pergunta e explicação de cada insight. Também usados nos exemplos e nos bloqueados.
export const META = {
  primordiais: { id: 'primordiais', nome: 'Imagens primordiais', titulo: 'Os temas centrais do seu acervo',
    termo: 'Jung chamava de imagens primordiais as figuras que voltam ao longo de uma vida inteira. Aqui, os temas que mais aparecem em todos os seus sonhos.' },
  ano: { id: 'ano', nome: 'Retrato do ano', titulo: 'O que este ano trouxe de diferente',
    termo: 'Cada ano tem a sua paisagem de sonhos. Aqui, os temas que ganharam espaço este ano em relação aos anos anteriores, os que mudaram de lugar e os que recuaram. Não diz o que o ano significou: mostra onde ele foi diferente.' },
  circum: { id: 'circum', nome: 'Circum-ambulação', titulo: 'O que está voltando agora',
    termo: 'Para Jung, os sonhos andam em volta de um mesmo centro, como quem dá voltas num lugar até ele se mostrar.' },
  constelacao: { id: 'constelacao', nome: 'Constelação', titulo: 'Um tema antigo que voltou',
    termo: 'Jung dizia que um complexo “se constela” quando é ativado de novo pela vida. Um tema que reaparece depois de muito tempo pode estar nesse ponto.' },
  serie: { id: 'serie', nome: 'Série', titulo: 'Temas que tomaram sonhos seguidos',
    termo: 'Jung preferia ler os sonhos em série, não um a um: o sentido aparece na sequência. Aqui, os temas que estiveram em vários sonhos em sequência.' },
  recorrente: { id: 'recorrente', nome: 'Motivo recorrente', titulo: 'O que atravessa os anos',
    termo: 'Os sonhos recorrentes eram, para Jung, sinal de uma questão que ainda pede resposta. Aqui, temas presentes em três anos diferentes ou mais.' },
  latencia: { id: 'latencia', nome: 'Latência', titulo: 'O que está em silêncio',
    termo: 'O que não aparece não desapareceu: fica latente no inconsciente. São temas que já foram frequentes e não voltam há mais de dois meses.' },
  complexo: { id: 'complexo', nome: 'Complexo', titulo: 'Temas que andam juntos',
    termo: 'Na psicologia analítica, um complexo é um núcleo de imagens e emoções que se atraem. Aqui, os temas que costumam aparecer no mesmo sonho.' },
  enantiodromia: { id: 'enantiodromia', nome: 'Enantiodromia', titulo: 'A virada dos últimos meses',
    termo: 'Termo que Jung tomou de Heráclito: tudo, levado ao extremo, tende a virar no seu contrário. Compara os últimos 3 meses com os 3 anteriores.' },
  figuras: { id: 'figuras', nome: 'Personificação', titulo: 'Quem aparece nos seus sonhos',
    termo: 'Jung notou que o inconsciente se apresenta em pessoas, conhecidas ou não. Aqui, as pessoas mais citadas nos seus relatos, pelo papel ou pelo nome, mesmo quando não viraram tema.' },
  lugares: { id: 'lugares', nome: 'Topografia', titulo: 'Os lugares onde você sonha',
    termo: 'Num sonho famoso, Jung desceu pelos andares de uma casa até o porão e viu ali uma imagem da própria psique. Aqui, os cenários que mais voltam nos relatos.' },
  associacao: { id: 'associacao', nome: 'Associação', titulo: 'Escritos, mas nunca marcados',
    termo: 'No teste de associação de Jung, o que importava era o que passava sem ser notado. Aqui, imagens frequentes nos relatos que ainda não viraram tema.' },
  grandes: { id: 'grandes', nome: 'Grande sonho', titulo: 'Os sonhos mais complexos',
    termo: 'Jung separava os sonhos pequenos, do dia a dia, dos grandes sonhos, cheios de imagens e lembrados por anos. Aqui, os relatos com mais temas, pessoas, lugares e imagens. Não diz qual sonho importa mais: mostra onde há mais material para levar à sessão.' },
  ciclo: { id: 'ciclo', nome: 'Ciclo', titulo: 'Nesta época, em outros anos',
    termo: 'A psique tem o seu próprio calendário: datas e estações carregadas costumam voltar. Aqui, o que você sonhou nestes mesmos dias em anos anteriores.' },
  estacoes: { id: 'estacoes', nome: 'Ritmo das estações', titulo: 'Temas que têm época',
    termo: 'Jung via a psique ligada aos ciclos da natureza. Aqui, temas que se concentram numa mesma estação do ano.' },
  confronto: { id: 'confronto', nome: 'Confronto', titulo: 'O que ainda pede elaboração',
    termo: 'Jung falava em confronto com o inconsciente: dar forma e resposta ao que o sonho trouxe. Aqui, o que você marcou e ainda está em aberto.' },
  energia: { id: 'energia', nome: 'Energia psíquica', titulo: 'O ritmo de lembrar',
    termo: 'Jung via a energia psíquica fluindo e refluindo, ora para fora, ora para dentro. Aqui, quantos sonhos você lembrou a cada mês.' },
  semana: { id: 'semana', nome: 'Ritmo semanal', titulo: 'Os dias em que você mais lembra',
    termo: 'A rotina mexe com o sono e com a lembrança. Fins de semana e dias de descanso costumam trazer mais sonhos, mas cada pessoa tem o seu ritmo.' },
};

function palavrasDe(s) {
  const bruto = ((s.titulo || '') + ' ' + (s.texto || '')).toLowerCase().match(/[\p{L}]+/gu) || [];
  const mapa = new Map(); // forma normalizada no singular -> forma original
  for (const p of bruto) {
    if (p.length < 2) continue;
    const n = singular(normalizar(p));
    if (!mapa.has(n)) mapa.set(n, p);
  }
  return mapa;
}

// Palavras que nomeiam a mesma imagem: "barco" e "navio" não são uma relação, são o mesmo barco.
const SINONIMOS = [
  'barco navio canoa bote lancha jangada embarcacao veleiro', 'cao cachorro cachorra cadela cachorrinho dog', 'gato gata gatinho gatinha felino',
  'casa lar residencia moradia', 'mar oceano', 'carro automovel veiculo', 'mae mamae', 'pai papai', 'avo vovo vovozinha', 'filho filha filhote',
  'crianca menino menina garoto garota guri guria', 'agua aguaceiro', 'rio riacho corrego', 'chuva chuvarada temporal', 'morte morrer morto morta morreu',
  'cobra serpente', 'aviao aeronave', 'onibus busao', 'escola colegio', 'medo assustado assustada', 'cair queda caindo caiu',
  'voar voando voo', 'dente dentes', 'bebe nenem', 'igreja templo capela', 'cemiterio tumulo', 'fogo incendio chama',
].map((g) => g.split(' '));
const GRUPO = new Map(SINONIMOS.flatMap((g, i) => g.map((w) => [w, i])));

// Campos: palavras que já moram no mesmo ambiente. Juntar duas delas não é descoberta
// (escola e colega, caminho e trilha, casa e escada). Uma palavra pode estar em mais de um campo.
const CAMPOS = [
  'escola colegio faculdade universidade aula sala professor professora colega turma prova recreio caderno quadro carteira estudar estudo livro aluno aluna diretor diretora uniforme',
  'trabalho emprego escritorio empresa chefe colega reuniao cliente salario computador mesa patrao funcionario',
  'casa apartamento quarto sala cozinha banheiro porao sotao escada porta janela telhado parede corredor quintal varanda garagem sofa cama mesa',
  'caminho trilha estrada rua avenida rota percurso calcada ponte esquina atalho',
  'mar praia onda areia mare oceano barco navio ilha porto marinheiro peixe tubarao',
  'agua rio lago lagoa piscina chuva molhado nadar afogar enchente cachoeira',
  'viagem mala aeroporto aviao hotel passaporte voo turista estrangeiro onibus trem estacao',
  'carro dirigir volante estrada transito motorista pneu garagem',
  'cidade rua predio avenida bairro centro praca transito loja shopping',
  'floresta mata arvore trilha bicho natureza folha galho montanha',
  'ceu nuvem estrela lua sol voar aviao passaro',
  'noite escuro lua sono dormir cama pesadelo',
  'hospital medico medica enfermeira doenca remedio cirurgia doente maca',
  'igreja padre missa altar reza oracao santo deus capela',
  'festa musica danca bebida cerveja aniversario bolo convidado casamento noiva noivo',
  'comida comer cozinha mesa almoco jantar fome prato',
  'familia mae pai irmao irma avo tio tia primo prima filho filha',
  'animal cachorro gato bicho cavalo passaro',
  'morte morrer enterro velorio cemiterio caixao luto',
  'fogo incendio fumaca queimar bombeiro',
  'dinheiro banco pagar conta compra loja',
  'celular telefone mensagem ligacao',
].map((g) => g.split(' '));
const CAMPO = new Map();
CAMPOS.forEach((g, i) => g.forEach((w) => { if (!CAMPO.has(w)) CAMPO.set(w, new Set()); CAMPO.get(w).add(i); }));
const camposDe = (texto) => {
  const r = new Set();
  for (const w of normalizar(texto).split(/[^a-z0-9]+/).filter(Boolean)) for (const f of [w, singular(w)]) for (const c of CAMPO.get(f) || []) r.add(c);
  return r;
};
// Mesma imagem ou mesmo ambiente: a relação é óbvia demais para ser observação.
export function obvio(a, b) {
  if (mesmaImagem(a, b)) return true;
  const ca = camposDe(a);
  for (const c of camposDe(b)) if (ca.has(c)) return true;
  return false;
}
const raiz = (w) => singular(normalizar(w)).replace(/(inho|inha|zinho|zinha|ao|a|o|e)$/, '');
// a e b falam da mesma imagem? (mesma raiz, sinônimo, ou uma é parte do nome da outra: "tia" e "Tia Marília")
export function mesmaImagem(a, b) {
  const pa = normalizar(a).split(/[^a-z0-9]+/).filter(Boolean).map(singular);
  const pb = normalizar(b).split(/[^a-z0-9]+/).filter(Boolean).map(singular);
  for (const x of pa) for (const y of pb) {
    if (x === y) return true;
    const rx = raiz(x), ry = raiz(y);
    if (rx.length >= 3 && rx === ry) return true;
    if (GRUPO.has(x) && GRUPO.get(x) === GRUPO.get(y)) return true;
  }
  return false;
}

// Meses, dias e palavras que aparecem com maiúscula sem ser nome de alguém.
const NAO_NOMES = new Set(('janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro '
  + 'domingo segunda terca quarta quinta sexta sabado natal pascoa deus jesus brasil eu ele ela voce nos eles elas '
  + 'meu minha seu sua dele dela isso aquilo depois entao quando mas porque ai la sim nao ok tipo').split(' '));

// Nomes próprios: palavras com maiúscula no meio da frase que nunca aparecem em minúscula.
function nomesPorRelato(sonhos) {
  const minusculas = new Set();
  const porRelato = sonhos.map((s) => {
    const achados = new Map();
    const frases = ((s.texto || '')).split(/[.!?…:;\n]+|["“”«»—–-]\s*/);
    for (const f of frases) {
      const ps = f.match(/[\p{L}]+/gu) || [];
      ps.forEach((p, k) => {
        if (/^\p{Ll}/u.test(p)) { minusculas.add(normalizar(p)); return; }
        if (k === 0 || p.length < 3 || p === p.toUpperCase()) return;
        const n = normalizar(p);
        if (!NAO_NOMES.has(n) && !achados.has(n)) achados.set(n, p);
      });
    }
    return achados;
  });
  return porRelato.map((m) => new Map([...m].filter(([n]) => !minusculas.has(n))));
}

// Pessoas do acervo, pelo papel (mãe, chefe) ou pelo nome, com os sonhos em que aparecem
// e as imagens (temas ou palavras) que mais aparecem nos mesmos sonhos.
function pessoasDoAcervo(ordenados, palavras, limite) {
  const set = new Set(FIGURAS);
  const lugares = new Set(LUGARES);
  const nomes = nomesPorRelato(ordenados);
  const presentes = ordenados.map((s, i) => {
    const m = new Map();
    for (const [k, orig] of palavras[i]) if (set.has(k)) m.set(k, orig);
    for (const [k, orig] of nomes[i]) if (!m.has(k)) m.set(k, orig);
    return m;
  });
  const conta = new Map(), forma = new Map(), ehNome = new Set();
  presentes.forEach((m, i) => { for (const [k, orig] of m) { conta.set(k, (conta.get(k) || 0) + 1); if (!forma.has(k)) forma.set(k, orig); if (nomes[i].has(k) && !set.has(k)) ehNome.add(k); } });
  const pessoas = [...conta].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, limite);
  return pessoas.map(([k, n]) => {
    const c = new Map(); // forma normalizada -> { n, tema?, palavra? }
    // Tema e palavra com a mesma forma contam juntos; se já foi tema, aparece como tema.
    const somar = (id, x) => { const v = c.get(id) || { n: 0 }; v.n++; if (x.tema) { v.tema = x.tema; delete v.palavra; } else if (!v.tema) v.palavra = x.palavra; c.set(id, v); };
    const sonhos = [];
    const outras = new Map();
    ordenados.forEach((s, i) => {
      if (!presentes[i].has(k)) return;
      sonhos.push({ id: s.id, titulo: s.titulo?.trim() || '', em: +new Date(s.sonhado_em) });
      for (const o of presentes[i].keys()) if (o !== k && conta.get(o) >= 3) outras.set(o, (outras.get(o) || 0) + 1);
      const vistos = new Set();
      for (const t of new Set(s.temas || [])) {
        const tn = singular(normalizar(t));
        if (tn === k || presentes[i].has(tn) || obvio(t, forma.get(k))) continue;
        vistos.add(tn); somar(tn, { tema: t });
      }
      for (const [w, orig] of palavras[i]) {
        if (w === k || vistos.has(w) || set.has(w) || !(ehSimbolo(w) || lugares.has(w)) || w.length < 3 || obvio(w, forma.get(k))) continue;
        somar(w, { palavra: orig });
      }
    });
    const ligados = [...c.entries()].filter(([, x]) => x.n >= 2)
      .sort((a, b) => b[1].n - a[1].n || (b[1].tema ? 1 : 0) - (a[1].tema ? 1 : 0)).slice(0, 8)
      .map(([chave, x]) => ({ chave, n: x.n, ...(x.tema ? { tema: x.tema } : { palavra: x.palavra }) }));
    return {
      chave: k, nome: forma.get(k), n, peloNome: ehNome.has(k), sonhos, ligados,
      junto: [...outras].filter(([, m]) => m >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([o, m]) => ({ nome: forma.get(o), n: m })),
    };
  });
}

// Tags que são nome de pessoa: palavras que nos relatos só aparecem com maiúscula (Natália),
// com ou sem parentesco junto (Tia Marília). Só o papel (mãe, pai, criança) não conta.
function tagsDePessoa(ordenados) {
  const minusculas = new Set(), maiusculas = new Set();
  for (const s of ordenados) for (const p of ((s.titulo || '') + ' ' + (s.texto || '')).match(/[\p{L}]+/gu) || []) {
    (/^\p{Lu}/u.test(p) ? maiusculas : minusculas).add(normalizar(p));
  }
  const figuras = new Set(FIGURAS);
  // Só nomes próprios: "mãe", "pai" e "criança" não contam; "Tia Marília" conta pelo Marília.
  const comum = (w) => figuras.has(w) || figuras.has(singular(w)) || ehSimbolo(w) || ehSimbolo(singular(w))
    || CAMPO.has(w) || LUGARES.includes(w) || NAO_NOMES.has(w) || minusculas.has(w);
  const pessoa = (t) => {
    const ws = normalizar(t).split(/[^a-z]+/).filter((w) => w.length > 1);
    const resto = ws.filter((w) => !figuras.has(w) && !figuras.has(singular(w)));
    if (!resto.length || resto.some(comum)) return false;
    // Com parentesco na frente (Tia Marília), basta não ser palavra comum; sozinho, o nome precisa
    // aparecer com maiúscula em algum relato, para "Ansiedade" não virar pessoa.
    return resto.length < ws.length || resto.some((w) => maiusculas.has(w));
  };
  return pessoa;
}

function pessoasPorTag(ordenados) {
  const ehPessoa = tagsDePessoa(ordenados);
  const N = ordenados.length;
  const freq = new Map();
  for (const s of ordenados) for (const t of new Set(s.temas || [])) freq.set(t, (freq.get(t) || 0) + 1);
  const pessoas = [...freq].filter(([t, n]) => n >= 3 && ehPessoa(t)).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([t]) => t);
  const ehDePessoa = new Set(pessoas);
  return pessoas.map((nome) => {
    const sonhos = [], com = new Map(), outras = new Map();
    ordenados.forEach((s) => {
      const ts = new Set(s.temas || []);
      if (!ts.has(nome)) return;
      sonhos.push({ id: s.id, titulo: s.titulo?.trim() || '', em: +new Date(s.sonhado_em) });
      for (const t of ts) {
        if (t === nome) continue;
        const papel = normalizar(t).split(/[^a-z]+/).some((w) => FIGURAS.includes(w) || FIGURAS.includes(singular(w)));
        if (ehDePessoa.has(t) || ehPessoa(t) || papel) outras.set(t, (outras.get(t) || 0) + 1);
        else if (!obvio(t, nome)) com.set(t, (com.get(t) || 0) + 1);
      }
    });
    const n = sonhos.length;
    // Ordena pelo que vem junto mais vezes, pesando o quanto aquela tag é rara no resto do acervo.
    const ligados = [...com].filter(([, m]) => m >= 2).map(([t, m]) => {
      const fora = (freq.get(t) - m) / Math.max(1, N - n);
      return { chave: 'tag:' + t, tema: t, n: m, nota: m * Math.min(3, (m / n) / Math.max(0.02, fora)) };
    }).sort((a, b) => b.nota - a.nota || b.n - a.n).slice(0, 8).map(({ nota, ...x }) => x); // eslint-disable-line no-unused-vars
    return {
      chave: 'tag:' + nome, nome, n, peloNome: false, ehTag: true, sonhos, ligados,
      junto: [...outras].filter(([, m]) => m >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([o, m]) => ({ nome: o, n: m })),
    };
  });
}

const contarPalavrasDoTexto = (s) => (((s.titulo || '') + ' ' + (s.texto || '')).match(/[\p{L}]+/gu) || []).length;

export function calcularInsights(sonhos, agora = Date.now()) {
  const ordenados = [...sonhos].sort((a, b) => +new Date(a.sonhado_em) - +new Date(b.sonhado_em));
  const comTema = ordenados.filter((s) => s.temas?.length);
  const primeiro = ordenados.length ? +new Date(ordenados[0].sonhado_em) : agora;
  const diasDeAcervo = Math.max(0, Math.floor((agora - primeiro) / DIA));

  // tema -> datas em que apareceu (em ordem)
  const ocorre = new Map();
  for (const s of comTema) for (const t of new Set(s.temas)) {
    if (!ocorre.has(t)) ocorre.set(t, []);
    ocorre.get(t).push(+new Date(s.sonhado_em));
  }
  const temasNorm = new Set([...ocorre.keys()].map((t) => singular(normalizar(t))));

  // Palavras de cada relato, calculadas uma vez só.
  const palavras = ordenados.map(palavrasDe);
  const contarPalavras = (alvo) => {
    const n = new Map(), forma = new Map();
    palavras.forEach((m) => { for (const [k, orig] of m) if (alvo(k)) { n.set(k, (n.get(k) || 0) + 1); if (!forma.has(k)) forma.set(k, orig); } });
    return [...n].map(([k, c]) => ({ k, n: c, forma: forma.get(k) })).sort((a, b) => b.n - a.n);
  };

  const lista = [];
  const add = (i) => { if ((i.itens && i.itens.length) || (i.barras && i.barras.some((b) => b.n))) lista.push(i); };

  // 1. Imagens primordiais: os temas que sustentam o acervo.
  add({
    ...META.primordiais,
    itens: [...ocorre].filter(([, d]) => d.length >= 3).sort((a, b) => b[1].length - a[1].length).slice(0, 6)
      .map(([tema, d]) => ({ tema, texto: plural(d.length, 'sonho', 'sonhos') + ' · ' + Math.round((d.length / comTema.length) * 100) + '% do acervo' })),
  });

  // 1b. Retrato do ano: o que este ano tem de diferente dos anteriores.
  // Compara a parte dos sonhos que cada tema ocupou no ano com a que ocupava antes,
  // e a posição dele entre os temas. No começo de janeiro, mostra o ano que acabou.
  {
    const hoje = new Date(agora);
    const doAno = (a) => comTema.filter((s) => new Date(s.sonhado_em).getFullYear() === a);
    let ano = hoje.getFullYear(), noAno = doAno(ano);
    if (hoje.getMonth() === 0 && noAno.length < 5 && doAno(ano - 1).length) { ano--; noAno = doAno(ano); }
    const inicio = +new Date(ano, 0, 1);
    const antes = comTema.filter((s) => +new Date(s.sonhado_em) < inicio);
    const contar = (lista) => { const c = new Map(); for (const s of lista) for (const t of new Set(s.temas)) c.set(t, (c.get(t) || 0) + 1); return c; };
    // Posição de cada tema (1º, 2º...): empatados dividem a mesma posição.
    const posicoes = (c) => { const r = new Map(); let pos = 0, ult = -1; [...c].sort((x, y) => y[1] - x[1]).forEach(([t, n], k) => { if (n !== ult) { pos = k + 1; ult = n; } r.set(t, pos); }); return r; };
    const cAno = contar(noAno), cAntes = contar(antes);
    const pAno = posicoes(cAno), pAntes = posicoes(cAntes);
    const parte = (n, total) => (total ? n / total : 0);
    const pct = (x) => Math.round(x * 100) + '%';
    let itens;
    if (antes.length >= 10) {
      const subiram = [...cAno].filter(([, n]) => n >= 2).map(([t, n]) => {
        const agoraP = parte(n, noAno.length), antesP = parte(cAntes.get(t) || 0, antes.length);
        return { t, n, agoraP, antesP };
      }).filter((x) => x.agoraP - x.antesP >= 0.04 && (x.antesP === 0 || x.agoraP / x.antesP >= 1.5))
        .sort((x, y) => (y.agoraP - y.antesP) - (x.agoraP - x.antesP)).slice(0, 6)
        .map((x) => ({ tema: x.t, texto: pct(x.agoraP) + ' dos sonhos de ' + ano + ' · '
          + (x.antesP ? 'antes, ' + pct(x.antesP) + ' · subiu do ' + pAntes.get(x.t) + 'º para o ' + pAno.get(x.t) + 'º lugar' : 'novo este ano, ' + pAno.get(x.t) + 'º lugar') }));
      const recuaram = [...cAntes].filter(([t, n]) => n >= 3 && pAntes.get(t) <= 10).map(([t, n]) => {
        const antesP = parte(n, antes.length), agoraP = parte(cAno.get(t) || 0, noAno.length);
        return { t, antesP, agoraP };
      }).filter((x) => x.agoraP <= x.antesP / 2 && x.antesP - x.agoraP >= 0.04)
        .sort((x, y) => (y.antesP - y.agoraP) - (x.antesP - x.agoraP)).slice(0, 3)
        .map((x) => ({ tema: x.t, texto: 'era o ' + pAntes.get(x.t) + 'º antes (' + pct(x.antesP) + ') · '
          + (cAno.get(x.t) ? 'em ' + ano + ', ' + pAno.get(x.t) + 'º (' + pct(x.agoraP) + ')' : 'não apareceu em ' + ano) }));
      itens = [...subiram, ...recuaram];
    } else {
      // Acervo sem anos anteriores para comparar: só os temas mais frequentes do ano.
      itens = [...cAno].filter(([, n]) => n >= 2).sort((x, y) => y[1] - x[1]).slice(0, 8)
        .map(([tema, n]) => ({ tema, texto: plural(n, 'sonho', 'sonhos') + ' · ' + pct(parte(n, noAno.length)) + ' dos sonhos de ' + ano }));
    }
    if (noAno.length >= 3) add({
      ...META.ano,
      titulo: antes.length >= 10 ? 'O que ' + ano + ' trouxe de diferente' : 'Os temas que mais apareceram em ' + ano,
      itens,
    });
  }

  // 2. Circum-ambulação: o que está voltando agora.
  add({
    ...META.circum,
    itens: [...ocorre]
      .map(([tema, d]) => ({ tema, n: d.filter((x) => agora - x <= 30 * DIA).length }))
      .filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, 5)
      .map((x) => ({ tema: x.tema, texto: plural(x.n, 'sonho', 'sonhos') + ' nos últimos 30 dias' })),
  });

  // 3. Constelação: tema antigo que voltou depois de muito tempo.
  add({
    ...META.constelacao,
    itens: [...ocorre]
      .filter(([, d]) => d.length >= 2 && agora - d[d.length - 1] <= 60 * DIA)
      .map(([tema, d]) => ({ tema, gap: d[d.length - 1] - d[d.length - 2] }))
      .filter((x) => x.gap >= 90 * DIA).sort((a, b) => b.gap - a.gap).slice(0, 5)
      .map((x) => ({ tema: x.tema, texto: 'voltou depois de ' + tempo(x.gap) + ' sem aparecer' })),
  });

  // 4. Série: temas que ocuparam sonhos seguidos.
  {
    const melhor = new Map(); // tema -> { n, ini }
    const corrente = new Map();
    comTema.forEach((s) => {
      const aqui = new Set(s.temas);
      for (const t of corrente.keys()) if (!aqui.has(t)) corrente.delete(t);
      for (const t of aqui) {
        const c = corrente.get(t) || { n: 0, ini: +new Date(s.sonhado_em) };
        c.n++; corrente.set(t, c);
        if (!melhor.has(t) || c.n > melhor.get(t).n) melhor.set(t, { ...c });
      }
    });
    add({
      ...META.serie,
      itens: [...melhor].filter(([, m]) => m.n >= 3).sort((a, b) => b[1].n - a[1].n).slice(0, 5)
        .map(([tema, m]) => ({ tema, texto: m.n + ' sonhos seguidos · a partir de ' + mesAno(m.ini) })),
    });
  }

  // 5. Motivo recorrente: o que atravessa os anos.
  {
    const anoAtual = new Date(agora).getFullYear();
    add({
      ...META.recorrente,
      itens: [...ocorre]
        .map(([tema, d]) => ({ tema, anos: new Set(d.map((x) => new Date(x).getFullYear())), d }))
        .filter((x) => x.anos.size >= 3).sort((a, b) => b.anos.size - a.anos.size || b.d.length - a.d.length).slice(0, 5)
        .map((x) => ({ tema: x.tema, texto: 'em ' + x.anos.size + ' anos diferentes, desde ' + Math.min(...x.anos) + (x.anos.has(anoAtual) ? ' · também este ano' : '') })),
    });
  }

  // 6. Latência: temas frequentes que estão em silêncio.
  add({
    ...META.latencia,
    itens: [...ocorre]
      .filter(([, d]) => d.length >= 3 && agora - d[d.length - 1] >= 60 * DIA)
      .sort((a, b) => b[1].length - a[1].length).slice(0, 5)
      .map(([tema, d]) => ({ tema, texto: plural(d.length, 'sonho', 'sonhos') + ' · o último há ' + tempo(agora - d[d.length - 1]) })),
  });

  // 7. Complexo: temas que andam juntos.
  {
    const pares = new Map();
    for (const s of comTema) {
      const t = [...new Set(s.temas)].sort();
      for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
        const k = t[i] + '\u0000' + t[j];
        pares.set(k, (pares.get(k) || 0) + 1);
      }
    }
    add({
      ...META.complexo,
      itens: [...pares].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 5)
        .map(([k, n]) => { const [a, b] = k.split('\u0000'); return { tema: a, par: b, texto: 'juntos em ' + plural(n, 'sonho', 'sonhos') }; }),
    });
  }

  // 8. Enantiodromia: a virada entre um período e outro.
  {
    const recente = new Map(), anterior = new Map();
    for (const [tema, d] of ocorre) for (const x of d) {
      const idade = agora - x;
      if (idade <= 90 * DIA) recente.set(tema, (recente.get(tema) || 0) + 1);
      else if (idade <= 180 * DIA) anterior.set(tema, (anterior.get(tema) || 0) + 1);
    }
    const cederam = [...anterior].filter(([t, n]) => n >= 3 && (recente.get(t) || 0) <= Math.floor(n / 3)).sort((a, b) => b[1] - a[1]);
    const surgiram = [...recente].filter(([t, n]) => n >= 3 && (anterior.get(t) || 0) <= Math.floor(n / 3)).sort((a, b) => b[1] - a[1]);
    add({
      ...META.enantiodromia,
      itens: [
        ...surgiram.slice(0, 3).map(([t, n]) => ({ tema: t, texto: 'cresceu: ' + (anterior.get(t) || 0) + ' → ' + n + ' sonhos' })),
        ...cederam.slice(0, 3).map(([t, n]) => ({ tema: t, texto: 'recuou: ' + n + ' → ' + (recente.get(t) || 0) + ' sonhos' })),
      ],
    });
  }

  // 9. Personificação: quem aparece nos relatos, pelo papel ou pelo nome.
  // (As imagens ligadas a cada pessoa ficam no Laboratório onírico.)
  add({
    ...META.figuras,
    itens: pessoasDoAcervo(ordenados, palavras, 6).map((p) => ({
      palavra: p.nome,
      texto: 'em ' + plural(p.n, 'relato', 'relatos') + (p.peloNome ? ' · pelo nome' : ''),
    })),
  });

  // 10. A casa da psique: os cenários.
  {
    const set = new Set(LUGARES);
    add({
      ...META.lugares,
      itens: contarPalavras((k) => set.has(k)).filter((x) => x.n >= 3).slice(0, 6)
        .map((x) => ({ palavra: x.forma, texto: 'em ' + plural(x.n, 'relato', 'relatos') })),
    });
  }

  // 11. Associação: símbolos que aparecem no texto e nunca viraram tema.
  {
    const ja = new Set([...FIGURAS, ...LUGARES, 'sonho', 'visao', 'presente', 'caminho', 'energia', 'alma', 'calma', 'brilho', 'frio', 'luz', 'medo', 'cair', 'velho']);
    add({
      ...META.associacao,
      itens: contarPalavras((k) => ehSimbolo(k) && !temasNorm.has(k) && !ja.has(k) && k.length > 2).filter((x) => x.n >= 4).slice(0, 6)
        .map((x) => ({ palavra: x.forma, texto: 'em ' + plural(x.n, 'relato', 'relatos') + ', nunca como tema' })),
    });
  }

  // 11b. Grande sonho: os relatos com mais material.
  if (ordenados.length >= 10) {
    const set = new Set(FIGURAS), lugares = new Set(LUGARES);
    const nomes = nomesPorRelato(ordenados);
    const medidos = ordenados.map((s, i) => {
      const temas = new Set(s.temas || []).size;
      let pessoas = nomes[i].size, cenarios = 0, imagens = 0;
      for (const k of palavras[i].keys()) {
        if (set.has(k)) pessoas++;
        else if (lugares.has(k)) cenarios++;
        else if (ehSimbolo(k)) imagens++;
      }
      const total = contarPalavrasDoTexto(s);
      return { s, temas, pessoas, cenarios, imagens, total, nota: temas * 2 + pessoas * 2 + cenarios * 2 + imagens + total / 80 };
    }).filter((x) => x.total >= 25);
    const media = medidos.length ? medidos.reduce((t, x) => t + x.nota, 0) / medidos.length : 0;
    add({
      ...META.grandes,
      itens: medidos.filter((x) => x.nota > media).sort((a, b) => b.nota - a.nota).slice(0, 5).map((x) => ({
        sonho: refSonho(x.s),
        texto: [
          x.temas && plural(x.temas, 'tema', 'temas'),
          x.pessoas && plural(x.pessoas, 'pessoa', 'pessoas'),
          x.cenarios && plural(x.cenarios, 'lugar', 'lugares'),
          x.imagens && plural(x.imagens, 'imagem', 'imagens'),
          plural(x.total, 'palavra', 'palavras'),
        ].filter(Boolean).join(' · '),
      })),
    });
  }

  // 13. Ciclo: o que você sonhou nesta época em outros anos.
  {
    const hoje = new Date(agora);
    const itens = ordenados.filter((s) => {
      const d = new Date(s.sonhado_em);
      if (d.getFullYear() >= hoje.getFullYear()) return false;
      const mesmoDia = new Date(hoje.getFullYear(), d.getMonth(), d.getDate());
      return Math.abs(mesmoDia - hoje) <= 3 * DIA;
    }).reverse().slice(0, 5).map((s) => ({ sonho: refSonho(s), texto: 'há ' + plural(hoje.getFullYear() - new Date(s.sonhado_em).getFullYear(), 'ano', 'anos') + ' · ' + dataDe(+new Date(s.sonhado_em)) }));
    add({
      ...META.ciclo,
      itens,
    });
  }

  // 14. Ritmo das estações: temas que se concentram numa estação.
  if (diasDeAcervo >= 365) {
    const itens = [...ocorre].filter(([, d]) => d.length >= 6).map(([tema, d]) => {
      const c = new Map();
      for (const x of d) { const e = ESTACAO(new Date(x).getMonth()); c.set(e, (c.get(e) || 0) + 1); }
      const [est, n] = [...c].sort((a, b) => b[1] - a[1])[0];
      return { tema, est, n, total: d.length };
    }).filter((x) => x.n / x.total >= 0.5).sort((a, b) => b.n / b.total - a.n / a.total).slice(0, 5)
      .map((x) => ({ tema: x.tema, texto: x.n + ' de ' + x.total + ' aparições no ' + x.est }));
    add({
      ...META.estacoes,
      itens,
    });
  }

  // 15. Confronto com o inconsciente: o que ainda pede elaboração.
  {
    const comConclusao = ordenados.filter((s) => s.conclusoes?.length).length;
    const atencao = ordenados.filter((s) => s.status === 'dar_atencao' && !s.conclusoes?.length);
    const sessao = ordenados.filter((s) => s.levar_sessao).length;
    const itens = [
      comConclusao ? { texto: plural(comConclusao, 'sonho já tem amplificação', 'sonhos já têm amplificação') } : null,
      sessao ? { texto: plural(sessao, 'sonho marcado', 'sonhos marcados') + ' para levar à sessão' } : null,
      ...atencao.slice(-4).reverse().map((s) => ({ sonho: refSonho(s), texto: 'pede atenção, sem amplificação' })),
    ].filter(Boolean);
    if (atencao.length || sessao) add({
      ...META.confronto,
      itens,
    });
  }

  // 16. Energia psíquica: o ritmo de lembrar.
  if (ordenados.length >= 5) {
    const hoje = new Date(agora);
    const barras = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const n = ordenados.filter((s) => { const x = new Date(s.sonhado_em); return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth(); }).length;
      barras.push({ rotulo: MESES[d.getMonth()], n });
    }
    const dias = new Map();
    for (const s of ordenados) { const k = new Date(s.sonhado_em).toDateString(); dias.set(k, (dias.get(k) || 0) + 1); }
    const varios = [...dias.values()].filter((n) => n >= 2).length;
    const ult30 = ordenados.filter((s) => agora - +new Date(s.sonhado_em) <= 30 * DIA).length;
    // Maior sequência de noites seguidas com registro.
    const noites = [...dias.keys()].map((k) => +new Date(k)).sort((a, b) => a - b);
    let seq = noites.length ? 1 : 0, maior = seq, fimMaior = noites[0];
    for (let i = 1; i < noites.length; i++) {
      seq = Math.round((noites[i] - noites[i - 1]) / DIA) === 1 ? seq + 1 : 1;
      if (seq > maior) { maior = seq; fimMaior = noites[i]; }
    }
    const meses = Math.max(1, diasDeAcervo / 30.4);
    const itens = [
      { texto: plural(ult30, 'sonho lembrado', 'sonhos lembrados') + ' nos últimos 30 dias' },
      diasDeAcervo >= 60 ? { texto: 'média de ' + (ordenados.length / meses).toFixed(1).replace('.', ',') + ' sonhos por mês desde o início' } : null,
      maior >= 3 ? { texto: 'maior sequência: ' + maior + ' noites seguidas, até ' + dataDe(fimMaior) } : null,
      varios ? { texto: plural(varios, 'noite', 'noites') + ' com mais de um sonho' } : null,
    ].filter(Boolean);
    add({
      ...META.energia,
      itens, barras,
    });

    // 17. Os dias da semana em que você mais lembra.
    if (ordenados.length >= 20) {
      const sem = Array(7).fill(0);
      for (const s of ordenados) sem[new Date(s.sonhado_em).getDay()]++;
      const ordem = [1, 2, 3, 4, 5, 6, 0];
      const top = sem.indexOf(Math.max(...sem));
      const baixo = sem.indexOf(Math.min(...sem));
      add({
        ...META.semana,
        barras: ordem.map((i) => ({ rotulo: SEMANA_CURTA[i], n: sem[i], destaque: i === top })),
        itens: [
          { texto: 'mais sonhos nas ' + SEMANA[top] + ' (' + sem[top] + ')' },
          top !== baixo ? { texto: 'menos nas ' + SEMANA[baixo] + ' (' + sem[baixo] + ')' } : null,
        ].filter(Boolean),
      });
    }
  }

  return { lista, total: sonhos.length, diasDeAcervo };
}

// ——— Laboratório onírico ———
// Observações extras, em teste: só aparecem para quem abriu o laboratório.
// Continuam sendo contagens: mostram o que anda junto, nunca o que significa.
export const META_LAB = {
  contexto: { id: 'contexto', nome: 'Contexto', titulo: 'O que rodeia cada tema',
    termo: 'Jung pedia para levantar o contexto de cada imagem: tudo o que vem junto com ela. Aqui, imagens que também aparecem em outros sonhos, mas se juntam a esse tema bem mais do que o acaso explicaria, e que você nunca marcou junto com ele. Sinônimos e variações do próprio tema ficam de fora.' },
  encadeamento: { id: 'encadeamento', nome: 'Encadeamento', titulo: 'Um tema que costuma puxar outro',
    termo: 'Lidos em série, os sonhos às vezes passam um tema adiante. Aqui, temas que aparecem no sonho seguinte a outro mais vezes do que no mesmo sonho.' },
  latente: { id: 'latente', nome: 'Complexo latente', titulo: 'Imagens que andam juntas sem virar tema',
    termo: 'Antes de ganhar nome, um complexo já junta imagens. Aqui, pares de palavras que aparecem nos mesmos relatos bem mais do que o acaso explicaria, sem nenhuma delas ser tema.' },
};

export function calcularLaboratorio(sonhos) {
  const ordenados = [...sonhos].sort((a, b) => +new Date(a.sonhado_em) - +new Date(b.sonhado_em));
  const N = ordenados.length;
  const lista = [];
  if (N < 10) return { lista, pessoas: [], nomes: [], mapaTemas: null, curva: null };
  const palavras = ordenados.map(palavrasDe);
  const temasDe = ordenados.map((s) => new Set(s.temas || []));
  const todosTemasNorm = new Set(ordenados.flatMap((s) => (s.temas || []).map((t) => singular(normalizar(t)))));
  const imagem = (k) => k.length > 2 && (ehSimbolo(k) || FIGURAS.includes(k) || LUGARES.includes(k));
  const add = (i) => { if (i.itens.length) lista.push(i); };

  // Em quantos relatos aparece cada palavra-imagem.
  const total = new Map(), forma = new Map();
  palavras.forEach((m) => { for (const [k, orig] of m) if (imagem(k)) { total.set(k, (total.get(k) || 0) + 1); if (!forma.has(k)) forma.set(k, orig); } });

  // 1. Contexto: palavras muito mais presentes nos sonhos de um tema.
  {
    const porTema = new Map();
    temasDe.forEach((ts, i) => { for (const t of ts) { if (!porTema.has(t)) porTema.set(t, []); porTema.get(t).push(i); } });
    const itens = [];
    for (const [tema, idx] of porTema) {
      const n = idx.length;
      if (n < 4 || n > N - 4) continue;
      const tNorm = singular(normalizar(tema));
      const marcadosJunto = new Set(idx.flatMap((i) => [...temasDe[i]].map((t) => singular(normalizar(t)))));
      const dentro = new Map();
      for (const i of idx) for (const k of palavras[i].keys()) if (imagem(k)) dentro.set(k, (dentro.get(k) || 0) + 1);
      const fortes = [...dentro].filter(([k, d]) => d >= 3 && k !== tNorm && !marcadosJunto.has(k) && !obvio(k, tema)
          // Palavra que quase só aparece com o tema é vocabulário do próprio tema (mar e onda):
          // o que interessa é a imagem que também vive em outros sonhos e mesmo assim se junta a ele.
          && total.get(k) - d >= 2 && d / total.get(k) <= 0.75)
        .map(([k, d]) => ({ k, d, forca: (d / n) / (((total.get(k) - d) + 1) / (N - n + 1)) }))
        .filter((x) => x.forca >= 2).sort((a, b) => b.forca - a.forca || b.d - a.d).slice(0, 5);
      if (fortes.length) itens.push({ tema, texto: 'em ' + plural(n, 'sonho', 'sonhos'), ligados: fortes.map((x) => ({ palavra: forma.get(x.k) })), peso: fortes[0].forca });
    }
    add({ ...META_LAB.contexto, itens: itens.sort((a, b) => b.peso - a.peso).slice(0, 5).map(({ peso, ...x }) => x) }); // eslint-disable-line no-unused-vars
  }

  // 2. Encadeamento: o tema de um sonho volta como outro tema no sonho seguinte (até 7 dias depois).
  {
    const depois = new Map(), juntos = new Map();
    const k2 = (a, b) => a + '\u0000' + b;
    for (let i = 0; i < N; i++) {
      const a = temasDe[i];
      for (const x of a) for (const y of a) if (x < y) juntos.set(k2(x, y), (juntos.get(k2(x, y)) || 0) + 1);
      if (i + 1 >= N || +new Date(ordenados[i + 1].sonhado_em) - +new Date(ordenados[i].sonhado_em) > 7 * 864e5) continue;
      for (const x of a) for (const y of temasDe[i + 1]) if (x !== y && !a.has(y)) depois.set(k2(x, y), (depois.get(k2(x, y)) || 0) + 1);
    }
    add({
      ...META_LAB.encadeamento,
      itens: [...depois].map(([k, n]) => { const [a, b] = k.split('\u0000'); return { a, b, n, j: juntos.get(a < b ? k2(a, b) : k2(b, a)) || 0 }; })
        .filter((x) => x.n >= 3 && x.n > x.j && !obvio(x.a, x.b)).sort((p, q) => q.n - p.n).slice(0, 5)
        .map((x) => ({ tema: x.a, par: x.b, seta: true, texto: plural(x.n, 'vez', 'vezes') + ' no sonho seguinte' + (x.j ? ' · ' + x.j + ' no mesmo' : ', nunca no mesmo') })),
    });
  }

  // 3. Complexo latente: pares de imagens que se atraem nos relatos, nenhuma marcada como tema.
  {
    const cand = [...total].filter(([k, n]) => n >= 3 && n <= N * 0.5 && !todosTemasNorm.has(k)).map(([k]) => k);
    const set = new Set(cand);
    const pares = new Map();
    palavras.forEach((m) => {
      const ks = [...m.keys()].filter((k) => set.has(k)).sort();
      for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const k = ks[i] + '\u0000' + ks[j]; pares.set(k, (pares.get(k) || 0) + 1); }
    });
    add({
      ...META_LAB.latente,
      itens: [...pares].map(([k, n]) => { const [a, b] = k.split('\u0000'); return { a, b, n, forca: (n * N) / (total.get(a) * total.get(b)) }; })
        .filter((x) => x.n >= 3 && x.forca >= 2 && !obvio(x.a, x.b)).sort((p, q) => q.n - p.n || q.forca - p.forca).slice(0, 5)
        .map((x) => ({ palavra: forma.get(x.a), parPalavra: forma.get(x.b), texto: 'juntas em ' + plural(x.n, 'relato', 'relatos') })),
    });
  }

  // Mapa das pessoas: quem aparece e o que vem junto com cada uma.
  // Quem aparece nos relatos (pelo papel ou pelo nome) e, à parte, as tags que são nome de alguém.
  const pessoas = pessoasDoAcervo(ordenados, palavras, 10);
  const nomes = pessoasPorTag(ordenados);

  // Mapa dos temas no tempo: os temas mais frequentes, mês a mês (ou por trimestre em acervos longos).
  let mapaTemas = null;
  {
    const ini = new Date(ordenados[0].sonhado_em), fim = new Date(ordenados[N - 1].sonhado_em);
    const meses = (fim.getFullYear() - ini.getFullYear()) * 12 + fim.getMonth() - ini.getMonth() + 1;
    const passo = meses > 36 ? 6 : meses > 12 ? 3 : 1; // semestre, trimestre ou mês
    // Colunas alinhadas ao começo de cada período (jan/jul, jan/abr/jul/out ou cada mês).
    const inicio = (d) => new Date(d.getFullYear(), d.getMonth() - (d.getMonth() % passo), 1);
    const a = inicio(ini), z = inicio(fim);
    const periodos = ((z.getFullYear() - a.getFullYear()) * 12 + z.getMonth() - a.getMonth()) / passo + 1;
    const colunas = Math.min(24, periodos);
    const base = new Date(z.getFullYear(), z.getMonth() - (colunas - 1) * passo, 1);
    const col = (d) => Math.floor(((d.getFullYear() - base.getFullYear()) * 12 + d.getMonth() - base.getMonth()) / passo);
    const rotulos = Array.from({ length: colunas }, (_, c) => {
      const d = new Date(base.getFullYear(), base.getMonth() + c * passo, 1);
      return { curto: passo === 1 ? MESES[d.getMonth()] : passo === 3 ? (Math.floor(d.getMonth() / 3) + 1) + 'º tri' : (d.getMonth() < 6 ? '1º' : '2º') + ' sem', ano: d.getFullYear() };
    });
    const ocorre = new Map();
    for (const s of ordenados) {
      const c = col(new Date(s.sonhado_em));
      if (c < 0) continue;
      for (const t of new Set(s.temas || [])) { if (!ocorre.has(t)) ocorre.set(t, Array(colunas).fill(0)); ocorre.get(t)[c]++; }
    }
    const totais = Array(colunas).fill(0);
    for (const s of ordenados) { const c = col(new Date(s.sonhado_em)); if (c >= 0) totais[c]++; }
    const linhas = [...ocorre].map(([tema, v]) => ({ tema, valores: v, total: v.reduce((a, b) => a + b, 0) }))
      .filter((l) => l.total >= 3).sort((a, b) => b.total - a.total).slice(0, 10);
    if (linhas.length >= 2) mapaTemas = { passo, rotulos, linhas, totais };
  }

  return { lista, pessoas, nomes, mapaTemas, curva: curvaDosTemas(ordenados), periodo: { ini: +new Date(ordenados[0].sonhado_em), fim: Date.now() } };
}

// Curva dos temas: em que parte dos sonhos de cada ano (ou semestre, em acervos curtos) cada tema aparece,
// e os casos que chamam atenção: o que subiu rápido, dois temas que parecem trocar de lugar e o que voltou.
// Usa a proporção, não o número, para um ano com mais registros não parecer cheio de tudo.
function curvaDosTemas(ordenados) {
  const N = ordenados.length;
  const datas = ordenados.map((s) => new Date(s.sonhado_em));
  const anos = datas[N - 1].getFullYear() - datas[0].getFullYear() + 1;
  // Por ano quando há anos suficientes com sonhos; senão, por semestre.
  return (anos >= 3 && curvaPor(true, ordenados, datas)) || curvaPor(false, ordenados, datas);
}

function curvaPor(porAno, ordenados, datas) {
  const N = ordenados.length;
  const sem = (d) => d.getFullYear() * 2 + (d.getMonth() < 6 ? 0 : 1);
  const chave = porAno ? (d) => d.getFullYear() : sem;
  const a = chave(datas[0]), z = chave(datas[N - 1]);
  const P = Math.min(12, z - a + 1);
  if (P < 3) return null;
  const base = z - P + 1;
  const rotulos = Array.from({ length: P }, (_, i) => {
    const k = base + i;
    return porAno ? String(k) : Math.floor(k / 2) + (k % 2 ? '.2' : '.1'); // 2025.1 = 1º semestre
  });
  const totais = Array(P).fill(0);
  const ocorre = new Map();
  ordenados.forEach((s, i) => {
    const c = chave(datas[i]) - base;
    if (c < 0) return;
    totais[c]++;
    for (const t of new Set(s.temas || [])) { if (!ocorre.has(t)) ocorre.set(t, Array(P).fill(0)); ocorre.get(t)[c]++; }
  });
  // Períodos com poucos sonhos fazem a proporção pular à toa: ficam de fora da conta dos destaques.
  const firme = totais.map((t) => t >= 5);
  if (firme.filter(Boolean).length < 3) return null;
  const agora = new Date();
  const parcial = chave(agora) === z; // o último período ainda está acontecendo
  const linhas = [...ocorre].map(([tema, n]) => ({
    tema, n, total: n.reduce((x, y) => x + y, 0),
    p: n.map((v, i) => (totais[i] ? v / totais[i] : null)),
  })).filter((l) => l.total >= 4).sort((x, y) => y.total - x.total);
  if (linhas.length < 2) return null;
  const pct = (v) => Math.round(v * 100) + '%';
  // Como o período entra numa frase: "em 2024" ou "no 1º semestre de 2024".
  const partes = (i) => { const [y, m] = rotulos[i].split('.'); return { y, m }; };
  const em = (i) => (porAno ? 'em ' + rotulos[i] : 'no ' + partes(i).m + 'º semestre de ' + partes(i).y);
  const de = (i) => (porAno ? 'de ' + rotulos[i] : 'do ' + partes(i).m + 'º semestre de ' + partes(i).y);
  const entre = (i, j) => (porAno ? `De ${rotulos[i]} a ${rotulos[j]}` : `Do ${partes(i).m}º semestre de ${partes(i).y} ao ${partes(j).m}º de ${partes(j).y}`);
  const idx = totais.map((_, i) => i).filter((i) => firme[i]);
  const destaques = [];

  // 1. Subiu rápido: o maior salto de um período firme para o seguinte.
  {
    let melhor = null;
    for (const l of linhas) for (let k = 1; k < idx.length; k++) {
      const i = idx[k - 1], j = idx[k];
      const d = l.p[j] - l.p[i];
      // Vindo do zero depois de já ter aparecido antes é uma volta, não uma subida: fica para o "Voltou".
      if (l.n[i] === 0 && idx.slice(0, k - 1).some((q) => l.n[q] > 0)) continue;
      if (l.n[j] >= 3 && d >= 0.12 && l.p[j] >= 2 * l.p[i] && (!melhor || d > melhor.d)) melhor = { l, i, j, d };
    }
    if (melhor) {
      const { l, i, j } = melhor;
      destaques.push({ id: 'subiu', nome: 'Subiu rápido', temas: [{ tema: l.tema, papel: 'sobe' }], de: i, ate: j,
        resumo: l.tema,
        texto: `${l.tema} foi de ${pct(l.p[i])} dos sonhos ${em(i)} para ${pct(l.p[j])} ${em(j)}: de ${l.n[i]} para ${l.n[j]} sonhos.` });
    }
  }

  // 2. Trocaram de lugar: um tema sobe enquanto outro desce, período a período, e quase nunca estão no mesmo sonho.
  {
    const firmes = (l) => idx.map((i) => l.p[i]);
    const media = (v) => v.reduce((x, y) => x + y, 0) / v.length;
    const corr = (u, v) => {
      const mu = media(u), mv = media(v);
      let num = 0, du = 0, dv = 0;
      for (let i = 0; i < u.length; i++) { num += (u[i] - mu) * (v[i] - mv); du += (u[i] - mu) ** 2; dv += (v[i] - mv) ** 2; }
      return du && dv ? num / Math.sqrt(du * dv) : 0;
    };
    // Variação entre o começo e o fim (média dos dois primeiros e dos dois últimos períodos firmes).
    const variacao = (v) => { const m = v.length >= 4 ? 2 : 1; return media(v.slice(-m)) - media(v.slice(0, m)); };
    const cand = linhas.slice(0, 15).map((l) => ({ l, v: firmes(l) })).map((x) => ({ ...x, dv: variacao(x.v) }));
    const subiu = destaques[0]?.temas[0].tema;
    let melhor = null, melhorSemSubiu = null;
    for (const s of cand) for (const d of cand) {
      if (s === d || s.dv < 0.08 || d.dv > -0.08) continue;
      const r = corr(s.v, d.v);
      if (r > -0.6) continue;
      const score = -r * (s.dv - d.dv);
      if (!melhor || score > melhor.score) melhor = { s, d, r, score };
      if (s.l.tema !== subiu && d.l.tema !== subiu && (!melhorSemSubiu || score > melhorSemSubiu.score)) melhorSemSubiu = { s, d, r, score };
    }
    // Se der, um par diferente do tema que subiu rápido, para os destaques não repetirem a mesma história.
    if (melhorSemSubiu) melhor = melhorSemSubiu;
    if (melhor) {
      const { s, d } = melhor;
      const i = idx[0], j = idx[idx.length - 1];
      const juntos = ordenados.filter((x) => (x.temas || []).includes(s.l.tema) && (x.temas || []).includes(d.l.tema)).length;
      destaques.push({ id: 'trocaram', nome: 'Trocaram de lugar', temas: [{ tema: s.l.tema, papel: 'sobe' }, { tema: d.l.tema, papel: 'desce' }], de: i, ate: j,
        resumo: s.l.tema + ' e ' + d.l.tema,
        texto: `${entre(i, j)}, enquanto ${s.l.tema} foi de ${pct(s.l.p[i])} para ${pct(s.l.p[j])} dos sonhos, ${d.l.tema} foi de ${pct(d.l.p[i])} para ${pct(d.l.p[j])}. `
          + (!juntos ? 'Nunca estiveram no mesmo sonho.' : juntos === 1 ? 'Estiveram no mesmo sonho só uma vez.' : `Estiveram no mesmo sonho ${juntos <= 3 ? 'só ' : ''}${juntos} vezes.`) });
    }
  }

  // 3. Voltou: some por pelo menos um período inteiro e reaparece com força.
  {
    const usados = new Set(destaques.flatMap((x) => x.temas.map((t) => t.tema)));
    let melhor = null;
    for (const l of linhas) {
      if (usados.has(l.tema)) continue;
      for (let k = 1; k < idx.length - 1; k++) {
        const i = idx[k];
        if (l.n[i] !== 0) continue;
        const antes = idx.slice(0, k).reduce((x, j) => x + l.n[j], 0);
        let fim = k + 1; while (fim < idx.length - 1 && l.n[idx[fim]] === 0) fim++;
        const depois = l.n[idx[fim]];
        if (antes >= 2 && depois >= 2 && (!melhor || depois > melhor.depois)) melhor = { l, sumiu: i, voltou: idx[fim], depois, antes };
      }
    }
    if (melhor) {
      const { l, sumiu, voltou } = melhor;
      destaques.push({ id: 'voltou', nome: 'Voltou', temas: [{ tema: l.tema, papel: 'volta' }], de: sumiu, ate: voltou,
        resumo: l.tema,
        texto: `${l.tema} não apareceu em nenhum sonho ${de(sumiu)} e voltou ${em(voltou)}, em ${l.n[voltou]} sonhos.` });
    }
  }

  // Os temas dos destaques sempre entram no gráfico, mesmo fora dos mais frequentes.
  const nosDestaques = new Set(destaques.flatMap((x) => x.temas.map((t) => t.tema)));
  const mostradas = linhas.filter((l, k) => k < 10 || nosDestaques.has(l.tema));
  return { porAno, rotulos, totais, firme, parcial, linhas: mostradas, destaques };
}

// ——— Retrato de um tema (laboratório) ———
// Tudo o que o acervo junta em volta de um tema ou de uma pessoa: o que vem junto, quem aparece,
// quando, o clima dos relatos e o que a própria pessoa já escreveu nas amplificações.
// Continua sendo contagem e as palavras de quem sonha: o retrato junta o material, não diz o que o tema significa.

const AFETOS = [
  ['medo', 'medo assustado assustada apavorado apavorada pavor terror susto temor'],
  ['angústia', 'angustia angustiado angustiada aflito aflita aflicao desespero desesperado desesperada'],
  ['ansiedade', 'ansiedade ansioso ansiosa nervoso nervosa tenso tensa preocupado preocupada'],
  ['tristeza', 'triste tristeza chorar chorando chorei choro melancolia'],
  ['raiva', 'raiva bravo brava irritado irritada furioso furiosa odio briga brigando brigar'],
  ['vergonha', 'vergonha envergonhado envergonhada constrangido constrangida humilhado humilhada'],
  ['culpa', 'culpa culpado culpada arrependido arrependida'],
  ['alegria', 'alegria alegre feliz felicidade contente rindo risada riso'],
  ['paz', 'paz calma calmo tranquilo tranquila tranquilidade sereno serena'],
  ['alívio', 'alivio aliviado aliviada'],
  ['saudade', 'saudade saudades'],
  ['desejo', 'desejo vontade atracao apaixonado apaixonada paixao'],
  ['perda', 'perdido perdida perder perdi perdendo sumiu sumir'],
  ['pressa', 'pressa atrasado atrasada atraso correndo corria correr fugir fugindo fugia'],
].map(([nome, ws]) => [nome, new Set(ws.split(' '))]);

// Os afetos que o relato nomeia. "Não tinha medo" e "sem pressa" não contam: a negação vem até 3 palavras antes.
const AFETO_DE = new Map(AFETOS.flatMap(([nome, ws]) => [...ws].map((w) => [w, nome])));
const NEGACAO = new Set(['nao', 'sem', 'nem', 'nunca']);
function afetosDe(s) {
  const r = new Set();
  for (const frase of ((s.titulo || '') + '. ' + (s.texto || '')).split(/[.!?…,;:\n]+/)) {
    const ws = normalizar(frase).match(/[a-z]+/g) || [];
    ws.forEach((w, i) => {
      const nome = AFETO_DE.get(w) || AFETO_DE.get(singular(w));
      if (nome && !ws.slice(Math.max(0, i - 3), i).some((x) => NEGACAO.has(x))) r.add(nome);
    });
  }
  return r;
}

const DIAS_SONHO = 864e5;

export function retratoDoTema(sonhos, tema) {
  const ordenados = [...sonhos].sort((a, b) => +new Date(a.sonhado_em) - +new Date(b.sonhado_em));
  const N = ordenados.length;
  const dentro = ordenados.map((s) => (s.temas || []).includes(tema));
  const idx = dentro.map((d, i) => (d ? i : -1)).filter((i) => i >= 0);
  const n = idx.length;
  if (!n) return null;
  const fora = Math.max(1, N - n);
  const ref = (i) => ({ id: ordenados[i].id, titulo: ordenados[i].titulo?.trim() || '', em: +new Date(ordenados[i].sonhado_em) });
  const forca = (d, total) => (d / n) / ((total - d + 0.5) / fora);
  const sonhosDoTema = idx.map(ref);

  // Tempo: quando chegou, quando voltou por último, o ano em que mais pesou e o silêncio atual.
  const primeiro = sonhosDoTema[0], ultimo = sonhosDoTema[n - 1];
  let fase = null;
  {
    const porAno = new Map();
    ordenados.forEach((s, i) => {
      const y = new Date(s.sonhado_em).getFullYear();
      const v = porAno.get(y) || { t: 0, d: 0 }; v.t++; if (dentro[i]) v.d++; porAno.set(y, v);
    });
    const anos = [...porAno].filter(([, v]) => v.t >= 8);
    if (anos.length >= 2 && n >= 4) {
      const [ano, v] = anos.sort((a, b) => b[1].d / b[1].t - a[1].d / a[1].t)[0];
      const geral = n / N;
      if (v.d >= 3 && v.d / v.t >= geral * 1.5) fase = { ano, n: v.d, total: v.t, p: v.d / v.t, geral };
    }
  }
  let silencio = null;
  if (n >= 3) {
    const vaos = idx.slice(1).map((i, k) => +new Date(ordenados[i].sonhado_em) - +new Date(ordenados[idx[k]].sonhado_em));
    const media = vaos.reduce((a, b) => a + b, 0) / vaos.length;
    const desde = Date.now() - ultimo.em;
    const depois = N - 1 - idx[n - 1]; // sonhos registrados depois do último com o tema
    if (desde > Math.max(60 * DIAS_SONHO, media * 2.5) && depois >= 5) silencio = { desde: ultimo.em, dias: Math.round(desde / DIAS_SONHO), depois };
  }

  // Com o que vem: outros temas no mesmo sonho, pesando o quanto são raros fora dele.
  const freq = new Map();
  ordenados.forEach((s) => { for (const t of new Set(s.temas || [])) freq.set(t, (freq.get(t) || 0) + 1); });
  const ehPessoaTag = tagsDePessoa(ordenados);
  const ehPapel = (t) => normalizar(t).split(/[^a-z]+/).some((w) => FIGURAS.includes(w) || FIGURAS.includes(singular(w)));
  const juntos = new Map();
  for (const i of idx) for (const t of new Set(ordenados[i].temas || [])) if (t !== tema && !mesmaImagem(t, tema)) juntos.set(t, (juntos.get(t) || 0) + 1);
  const companhia = [], pessoas = new Map();
  for (const [t, d] of juntos) {
    if (d < 2) continue;
    const item = { tema: t, n: d, f: forca(d, freq.get(t)), total: freq.get(t) };
    if (ehPessoaTag(t) || ehPapel(t)) pessoas.set('tag:' + t, { nome: t, tag: true, n: d, f: item.f });
    else companhia.push(item);
  }
  companhia.sort((a, b) => b.n * Math.min(3, b.f) - a.n * Math.min(3, a.f));

  // Quem aparece nos relatos: pelo papel (mãe, chefe) ou pelo nome.
  const palavras = ordenados.map(palavrasDe);
  const nomes = nomesPorRelato(ordenados);
  {
    const total = new Map(), d = new Map(), forma = new Map();
    ordenados.forEach((s, i) => {
      const aqui = new Map();
      for (const [k, orig] of palavras[i]) if (FIGURAS.includes(k)) aqui.set(k, orig);
      for (const [k, orig] of nomes[i]) if (!aqui.has(k)) aqui.set(k, orig);
      for (const [k, orig] of aqui) {
        total.set(k, (total.get(k) || 0) + 1);
        if (!forma.has(k)) forma.set(k, orig);
        if (dentro[i]) d.set(k, (d.get(k) || 0) + 1);
      }
    });
    for (const [k, m] of d) {
      if (m < 2 || mesmaImagem(k, tema)) continue;
      const nome = forma.get(k);
      if ([...pessoas.values()].some((p) => mesmaImagem(p.nome, nome))) continue;
      pessoas.set(k, { nome, n: m, f: forca(m, total.get(k)) });
    }
  }
  const listaPessoas = [...pessoas.values()].filter((p) => p.tag || p.f >= 1.3 || p.n >= Math.max(3, n * 0.3))
    .sort((a, b) => b.n * Math.min(3, b.f) - a.n * Math.min(3, a.f)).slice(0, 6);

  // Imagens dos relatos que se juntam a esse tema bem mais do que no resto do acervo, sem ser tema junto.
  const imagens = [];
  {
    const temasJunto = new Set([...juntos.keys()].map((t) => singular(normalizar(t))));
    const total = new Map(), d = new Map(), forma = new Map();
    palavras.forEach((m, i) => {
      for (const [k, orig] of m) {
        if (k.length < 3 || !(ehSimbolo(k) || LUGARES.includes(k))) continue;
        total.set(k, (total.get(k) || 0) + 1);
        if (!forma.has(k)) forma.set(k, orig);
        if (dentro[i]) d.set(k, (d.get(k) || 0) + 1);
      }
    });
    for (const [k, m] of d) {
      // Pessoas já estão no bloco delas; o vocabulário do próprio tema (casa e quarto) não é descoberta.
      if (m < 2 || temasJunto.has(k) || FIGURAS.includes(k) || mesmaImagem(k, tema) || obvio(k, tema)) continue;
      if (listaPessoas.some((p) => mesmaImagem(p.nome, k))) continue;
      const f = forca(m, total.get(k));
      if (f >= 1.8) imagens.push({ palavra: forma.get(k), n: m, f });
    }
    imagens.sort((a, b) => b.n * Math.min(4, b.f) - a.n * Math.min(4, a.f));
  }

  // Clima: palavras de afeto nos relatos com esse tema, comparadas com o resto do acervo.
  const clima = [];
  {
    const tem = ordenados.map(afetosDe);
    for (const [nome] of AFETOS) {
      let d = 0, t = 0;
      tem.forEach((r, i) => { if (r.has(nome)) { t++; if (dentro[i]) d++; } });
      if (d >= 2) clima.push({ nome, n: d, p: d / n, pFora: (t - d) / fora, f: forca(d, t) });
    }
    clima.sort((a, b) => b.n * Math.min(3, b.f) - a.n * Math.min(3, a.f));
  }

  // Antes e depois: o tema que vem no sonho anterior e no seguinte (até 7 dias de distância).
  const antes = new Map(), depois = new Map();
  for (const i of idx) {
    const t0 = +new Date(ordenados[i].sonhado_em);
    if (i > 0 && t0 - +new Date(ordenados[i - 1].sonhado_em) <= 7 * DIAS_SONHO && !dentro[i - 1])
      for (const t of new Set(ordenados[i - 1].temas || [])) antes.set(t, (antes.get(t) || 0) + 1);
    if (i + 1 < N && +new Date(ordenados[i + 1].sonhado_em) - t0 <= 7 * DIAS_SONHO && !dentro[i + 1])
      for (const t of new Set(ordenados[i + 1].temas || [])) depois.set(t, (depois.get(t) || 0) + 1);
  }
  const sequencia = (m) => [...m].filter(([t, k]) => k >= 2 && !mesmaImagem(t, tema)).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([t, k]) => ({ tema: t, n: k }));

  // As palavras de quem sonha: amplificações dos sonhos com o tema e as de outros sonhos que falam dele.
  const tNorm = normalizar(tema);
  const citaTema = (txt) => {
    const ws = normalizar(txt).split(/[^a-z0-9]+/).filter(Boolean).map(singular);
    const alvo = tNorm.split(/[^a-z0-9]+/).filter(Boolean).map(singular);
    return alvo.length > 0 && alvo.every((a) => ws.includes(a));
  };
  const amplificacoes = [], emOutros = [];
  ordenados.forEach((s, i) => {
    for (const c of s.conclusoes || []) {
      const texto = (c.texto || '').trim();
      if (!texto) continue;
      const a = { texto, cita: citaTema(texto), sonho: ref(i), em: c.em ? +new Date(c.em) : +new Date(s.sonhado_em) };
      if (dentro[i]) amplificacoes.push(a); else if (a.cita) emOutros.push(a);
    }
  });
  // Primeiro as que falam do tema pelo nome, depois as mais recentes.
  amplificacoes.sort((a, b) => (b.cita - a.cita) || b.em - a.em);
  emOutros.sort((a, b) => b.em - a.em);
  const comAmplificacao = new Set(amplificacoes.map((a) => a.sonho.id)).size;

  const atencao = idx.filter((i) => ordenados[i].status === 'dar_atencao').map(ref).reverse();
  const favoritos = idx.filter((i) => ordenados[i].favorito).length;

  // Perguntas para levar à sessão: montadas com os números acima, sem sugerir resposta.
  const perguntas = [`O que ${tema} é para você fora dos sonhos? O que vem à cabeça quando você pensa em ${tema}, sem filtrar?`];
  const c0 = companhia.find((c) => c.f >= 1.2 || c.n >= 3);
  if (c0) perguntas.push(`${tema} e ${c0.tema} aparecem juntos em ${plural(c0.n, 'sonho', 'sonhos')}. Onde os dois se encontram na sua vida acordada?`);
  const p0 = listaPessoas[0];
  if (p0) perguntas.push(`${p0.nome} está em ${p0.n} dos ${n} sonhos com ${tema}. O que ${p0.nome} tem a ver com ${tema} para você?`);
  if (fase) perguntas.push(`${tema} pesou mais em ${fase.ano}: esteve em ${Math.round(fase.p * 100)}% dos sonhos daquele ano. O que acontecia na sua vida nessa época?`);
  if (silencio) perguntas.push(`${tema} não aparece desde ${dataDe(silencio.desde)}, mesmo com ${plural(silencio.depois, 'sonho registrado', 'sonhos registrados')} depois. O que mudou desde então?`);
  const cl = clima.find((x) => x.f >= 1.5);
  if (cl) perguntas.push(`Nos relatos com ${tema}, ${cl.nome} aparece em ${cl.n} de ${n}. Como é ${cl.nome} para você, hoje?`);
  const dp = sequencia(depois)[0];
  if (dp && dp.n >= 3) perguntas.push(`Depois de sonhar com ${tema}, ${dp.tema} veio no sonho seguinte ${plural(dp.n, 'vez', 'vezes')}. O que um puxa do outro?`);
  if (!amplificacoes.length && !emOutros.length) perguntas.push(`Você ainda não escreveu amplificações nos sonhos com ${tema}. Que lembranças, histórias ou imagens se ligam a ${tema} para você?`);

  return {
    tema, n, N, p: n / N, primeiro, ultimo, sonhos: sonhosDoTema, fase, silencio,
    companhia: companhia.slice(0, 6), pessoas: listaPessoas, imagens: imagens.slice(0, 8), clima: clima.slice(0, 5),
    antes: sequencia(antes), depois: sequencia(depois),
    amplificacoes, emOutros, comAmplificacao, atencao, favoritos, perguntas: perguntas.slice(0, 6).map((q) => q.charAt(0).toUpperCase() + q.slice(1)),
    periodo: { ini: +new Date(ordenados[0].sonhado_em), fim: Date.now() },
  };
}

// ——— Momento atual (laboratório) ———
// Onde os sonhos estão agora: os últimos do acervo contra todos os anteriores, com o mais recente
// pesando mais. Traz as contagens (o que ocupa espaço, chegou, voltou e calou) e, por cima delas,
// uma leitura em hipóteses (lerMomento). Não é diagnóstico e não dá significado a símbolo nenhum.
const JANELA = 60 * DIA; // os últimos 60 dias...
const MIN_RECENTES = 5, MAX_RECENTES = 20; // ...com pelo menos 5 e no máximo 20 sonhos
const MEIA_VIDA = 5; // a cada 5 sonhos para trás, o peso cai pela metade

// Afetos que pesam e que aliviam, para comparar o tom dos relatos. Saudade e desejo podem ser os dois: ficam de fora.
const PESAM = ['medo', 'angústia', 'ansiedade', 'tristeza', 'raiva', 'vergonha', 'culpa', 'perda', 'pressa'];
const ALIVIAM = ['alegria', 'paz', 'alívio'];

const juntar = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]);
const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

export function momentoAtual(todos, agora = Date.now()) {
  const ordenados = todos.filter((s) => !ehAnotacao(s)).sort((a, b) => +new Date(a.sonhado_em) - +new Date(b.sonhado_em));
  const N = ordenados.length;
  if (N < 10) return null;
  const em = ordenados.map((s) => +new Date(s.sonhado_em));
  const ultimoEm = em[N - 1];
  // A janela conta a partir do último sonho, não de hoje: quem parou de anotar vê o último retrato possível.
  const naJanela = em.filter((x) => ultimoEm - x <= JANELA).length;
  const R = Math.min(MAX_RECENTES, Math.max(MIN_RECENTES, naJanela), N - MIN_RECENTES);
  const corte = N - R; // daqui para a frente é "agora"; antes, "o resto"
  const peso = (i) => 0.5 ** ((N - 1 - i) / MEIA_VIDA);
  let pesoTotal = 0;
  for (let i = corte; i < N; i++) pesoTotal += peso(i);
  const ref = (i) => ({ id: ordenados[i].id, titulo: ordenados[i].titulo?.trim() || '', em: em[i] });

  // Mede cada coisa (tema, pessoa, afeto) nos sonhos recentes e no resto do acervo.
  const medir = (conjuntos) => {
    const m = new Map();
    conjuntos.forEach((c, i) => {
      for (const x of c) {
        if (!m.has(x)) m.set(x, { nome: x, n: 0, antes: 0, soma: 0, datas: [] });
        const v = m.get(x);
        v.datas.push(i);
        if (i >= corte) { v.n++; v.soma += peso(i); } else v.antes++;
      }
    });
    return [...m.values()].map((v) => ({ ...v, p: v.n / R, pAntes: v.antes / corte, forca: v.soma / pesoTotal, noUltimo: v.datas[v.datas.length - 1] === N - 1 }));
  };

  // Temas
  const temas = medir(ordenados.map((s) => new Set(s.temas || [])));
  const recentes = temas.filter((t) => t.n > 0).sort((a, b) => b.forca - a.forca || b.n - a.n);
  const centro = recentes.filter((t) => t.n >= 2).slice(0, 5);
  const novos = [], voltaram = [];
  for (const t of recentes) {
    const primeiro = t.datas.find((i) => i >= corte);
    const anterior = t.datas.filter((i) => i < corte).pop();
    if (anterior === undefined) novos.push({ tema: t.nome, n: t.n, noUltimo: t.noUltimo, em: em[primeiro] });
    else if (em[primeiro] - em[anterior] >= 90 * DIA) voltaram.push({ tema: t.nome, n: t.n, noUltimo: t.noUltimo, gap: em[primeiro] - em[anterior], fora: tempo(em[primeiro] - em[anterior]) });
  }
  // Primeiro o que está no sonho mais recente.
  novos.sort((a, b) => b.noUltimo - a.noUltimo || b.n - a.n || b.em - a.em);
  voltaram.sort((a, b) => b.noUltimo - a.noUltimo || b.n - a.n || b.gap - a.gap);
  // Calaram: pela frequência de antes, eram esperados em pelo menos 2 dos sonhos recentes, e não vieram.
  const calaram = temas.filter((t) => t.n === 0 && t.antes >= 3 && t.pAntes * R >= 2)
    .sort((a, b) => b.antes - a.antes).slice(0, 4)
    .map((t) => ({ tema: t.nome, pAntes: t.pAntes, ultimo: em[t.datas[t.datas.length - 1]] }));

  // Pessoas, pelo papel ou pelo nome, e o clima (afetos que os relatos nomeiam)
  const palavras = ordenados.map(palavrasDe);
  const nomes = nomesPorRelato(ordenados);
  const forma = new Map();
  const quem = ordenados.map((_, i) => {
    const c = new Set();
    for (const [k, orig] of [...palavras[i]].filter(([k]) => FIGURAS.includes(k)).concat([...nomes[i]])) {
      c.add(k);
      if (!forma.has(k)) forma.set(k, orig);
    }
    return c;
  });
  const pessoas = medir(quem).filter((p) => p.n >= 2).sort((a, b) => b.forca - a.forca || b.n - a.n).slice(0, 5)
    .map((p) => ({ ...p, nome: forma.get(p.nome) }));
  const afetos = ordenados.map(afetosDe);
  const clima = medir(afetos).filter((c) => c.n >= 2).sort((a, b) => b.forca - a.forca || b.n - a.n).slice(0, 5);

  // O sonho mais recente, e o que cada tema dele já fez antes no acervo
  const u = N - 1;
  const porNome = new Map(temas.map((t) => [t.nome, t]));
  const ultimo = {
    ...ref(u),
    temas: [...new Set(ordenados[u].temas || [])].map((nome) => {
      const t = porNome.get(nome);
      const anterior = t.datas[t.datas.length - 2];
      if (anterior === undefined) return { tema: nome, texto: 'primeira vez no acervo' };
      const gap = em[u] - em[anterior];
      if (gap >= 90 * DIA) return { tema: nome, texto: 'voltou depois de ' + tempo(gap) };
      return { tema: nome, texto: t.n >= 2 ? `em ${t.n} dos últimos ${R} sonhos` : `${plural(t.datas.length, 'sonho', 'sonhos')} no acervo` };
    }),
    pessoas: [...quem[u]].map((k) => forma.get(k)),
    afetos: [...afetos[u]],
    comAmplificacao: !!ordenados[u].conclusoes?.length,
  };

  // Em aberto: sonhos recentes que você marcou e ainda não têm amplificação.
  const abertos = [];
  for (let i = N - 1; i >= corte; i--) {
    const s = ordenados[i];
    if ((s.status === 'dar_atencao' || s.levar_sessao) && !s.conclusoes?.length) abertos.push(ref(i));
  }
  let semAmplificacao = 0;
  for (let i = corte; i < N; i++) if (!ordenados[i].conclusoes?.length) semAmplificacao++;

  // A síntese, em frases montadas com os números acima.
  const pct = (v) => Math.round(v * 100) + '%';
  const c1 = centro[0];
  const comTema = recentes.length > 0;
  const titulo = c1 && c1.p >= 0.3 ? `${maiuscula(c1.nome)} no centro dos sonhos de agora`
    : c1 ? 'Sonhos espalhados, sem um tema no centro'
      : comTema ? 'Nenhum tema se repete nos sonhos de agora' : 'Os sonhos de agora ainda não têm temas';
  const frases = [];
  if (c1) {
    const compara = !c1.antes ? 'e antes não tinha aparecido'
      : c1.p >= c1.pAntes * 1.5 ? `mais do que no resto do acervo (${pct(c1.p)} contra ${pct(c1.pAntes)})`
        : c1.p <= c1.pAntes / 1.5 ? `menos do que no resto do acervo (${pct(c1.p)} contra ${pct(c1.pAntes)})`
          : `perto do que já era no resto do acervo (${pct(c1.p)} contra ${pct(c1.pAntes)})`;
    frases.push(`${maiuscula(c1.nome)} é o tema que mais pesa agora: está em ${c1.n} dos últimos ${R} sonhos, ${compara}.`);
    if (centro[1]) frases.push(`Logo depois ${centro[2] ? 'vêm' : 'vem'} ${juntar(centro.slice(1, 3).map((t) => t.nome))}.`);
  }
  if (voltaram[0]) frases.push(`${maiuscula(voltaram[0].tema)} voltou depois de ${voltaram[0].fora} sem aparecer${voltaram[0].noUltimo ? ', justo no sonho mais recente' : ''}.`);
  if (novos[0]) frases.push(novos.length === 1 ? `${maiuscula(novos[0].tema)} apareceu pela primeira vez.` : `${maiuscula(juntar(novos.slice(0, 3).map((t) => t.tema)))} apareceram pela primeira vez.`);
  if (calaram[0]) frases.push(`${maiuscula(calaram[0].tema)}, que estava em ${pct(calaram[0].pAntes)} dos sonhos de antes, não veio em nenhum destes.`);
  if (clima[0]) frases.push(`Nos relatos, o sentimento que você mais nomeia é ${clima[0].nome}, em ${clima[0].n} dos ${R}.`);

  const leitura = lerMomento({ R, corte, N, temas, centro, novos, voltaram, calaram, pessoas, afetos, ordenados, ultimo, ref, pct });

  // Perguntas para a sessão, a começar pelo sonho mais recente. Sem sugerir resposta.
  const perguntas = [`O que você estava vivendo nos dias em volta do sonho mais recente${ultimo.titulo ? `, “${ultimo.titulo}”` : ''}?`];
  if (c1) perguntas.push(`${maiuscula(c1.nome)} está em ${c1.n} dos últimos ${R} sonhos. Onde ${c1.nome} aparece na sua vida acordada, hoje?`);
  if (voltaram[0]) perguntas.push(`${maiuscula(voltaram[0].tema)} ficou ${voltaram[0].fora} sem aparecer. O que havia na sua vida da outra vez, e o que há agora?`);
  if (calaram[0]) perguntas.push(`${maiuscula(calaram[0].tema)} aparecia bastante e não vem desde ${dataDe(calaram[0].ultimo)}. O que mudou desde então?`);
  if (clima[0]) perguntas.push(`${maiuscula(clima[0].nome)} aparece em ${clima[0].n} dos últimos ${R} relatos. Como é ${clima[0].nome} para você, fora dos sonhos?`);

  return {
    titulo, frases, leitura, ultimo, R, resto: corte, de: em[corte], ate: ultimoEm,
    parado: agora - ultimoEm > 45 * DIA ? tempo(agora - ultimoEm) : null,
    centro, novos: novos.slice(0, 5), voltaram: voltaram.slice(0, 5), calaram, pessoas, clima,
    abertos: abertos.slice(0, 4), totalAbertos: abertos.length, semAmplificacao, perguntas: perguntas.slice(0, 5),
  };
}

// Uma leitura possível do momento: hipóteses montadas por regras, sem IA, a partir das contagens.
// Fala do movimento dos sonhos (insistir, voltar, ceder lugar), nunca do significado de um símbolo.
// Cada hipótese traz outro caminho possível, o dado de onde saiu e os sonhos para reler.
function lerMomento({ R, corte, N, temas, centro, novos, voltaram, calaram, pessoas, afetos, ordenados, ultimo, ref, pct }) {
  const q = (t) => `“${t}”`;
  const recentesCom = (testa) => {
    const r = [];
    for (let i = N - 1; i >= corte && r.length < 3; i--) if (testa(i)) r.push(ref(i));
    return r;
  };
  const tem = (i, t) => (ordenados[i].temas || []).includes(t);
  const hipoteses = [];
  const c1 = centro[0];
  const insiste = c1 && c1.p >= 0.3 && c1.n >= 3 && c1.p >= c1.pAntes * 1.3;
  const v1 = voltaram[0];

  if (insiste) hipoteses.push({
    id: 'insiste', nome: 'Algo insiste',
    texto: `Os sonhos parecem dar voltas em torno de ${q(c1.nome)}. Para Jung, essa insistência costuma cercar uma questão que ainda não se mostrou inteira. Pode ser que algo ligado a isso esteja pedindo atenção agora; também pode ser o eco de dias em que o assunto esteve por perto.`,
    base: `${c1.n} dos últimos ${R} sonhos (${pct(c1.p)}), contra ${pct(c1.pAntes)} antes`,
    sonhos: recentesCom((i) => tem(i, c1.nome)),
  });

  if (v1) hipoteses.push({
    id: 'volta', nome: 'Algo antigo foi tocado',
    texto: `${q(v1.tema)} estava longe e reapareceu${v1.noUltimo ? ' justo no sonho mais recente' : ''}. Jung dizia que um complexo se constela quando a vida volta a tocar nele. Talvez alguma coisa destes dias tenha encostado numa história mais velha; ou a volta é passageira, e os próximos sonhos vão dizer.`,
    base: `voltou depois de ${v1.fora}`,
    sonhos: recentesCom((i) => tem(i, v1.tema)),
  });

  // Dois temas que passaram a vir no mesmo sonho.
  let par = null;
  {
    const pares = new Map();
    ordenados.forEach((s, i) => {
      const t = [...new Set(s.temas || [])].sort();
      for (let a = 0; a < t.length; a++) for (let b = a + 1; b < t.length; b++) {
        const k = t[a] + '\u0000' + t[b];
        const v = pares.get(k) || { a: t[a], b: t[b], n: 0, antes: 0 };
        if (i >= corte) v.n++; else v.antes++;
        pares.set(k, v);
      }
    });
    par = [...pares.values()].filter((x) => x.n >= 2 && x.n / R >= 2 * (x.antes / corte) && !obvio(x.a, x.b)).sort((x, y) => y.n - x.n)[0];
    if (par) hipoteses.push({
      id: 'par', nome: 'Duas imagens se procuram',
      texto: `${q(par.a)} e ${q(par.b)} têm vindo no mesmo sonho. Imagens que se atraem assim podem estar ligadas por um mesmo sentimento, mesmo quando na vida acordada parecem assuntos separados. Ou dividem só o cenário: reler os sonhos lado a lado ajuda a distinguir.`,
      base: `juntos em ${par.n} dos últimos ${R} sonhos; antes, ${par.antes ? `em ${par.antes} de ${corte}` : 'nunca'}`,
      sonhos: recentesCom((i) => tem(i, par.a) && tem(i, par.b)),
    });
  }

  // O tom: em quantos relatos há um afeto que pesa ou que alivia, agora e antes.
  let tom = null;
  {
    const parte = (nomes, de, ate) => {
      let n = 0;
      for (let i = de; i < ate; i++) if (nomes.some((x) => afetos[i].has(x))) n++;
      return { n, p: n / (ate - de) };
    };
    const pesa = parte(PESAM, corte, N), pesaAntes = parte(PESAM, 0, corte);
    const alivia = parte(ALIVIAM, corte, N), aliviaAntes = parte(ALIVIAM, 0, corte);
    const dPesa = pesa.p - pesaAntes.p, dAlivia = alivia.p - aliviaAntes.p;
    const monta = (id, nome, texto, x, antes, nomes, oque) => ({
      id, nome, texto, base: `${oque} em ${x.n} dos últimos ${R} relatos (${pct(x.p)}), contra ${pct(antes.p)} antes`,
      sonhos: recentesCom((i) => nomes.some((a) => afetos[i].has(a))),
    });
    if (pesa.n >= 3 && dPesa >= 0.15 && dPesa >= dAlivia) tom = monta('pesa', 'O tom ficou mais carregado',
      'Seus relatos nomeiam mais sentimentos difíceis do que antes. Pode ser um período mais exigente, ou o contrário: sentimentos que antes ficavam calados encontrando palavra. Vale notar se o tom dos dias acompanha o das noites.', pesa, pesaAntes, PESAM, 'sentimentos difíceis');
    else if (alivia.n >= 3 && dAlivia >= 0.15) tom = monta('alivia', 'O tom ficou mais leve',
      'Seus relatos nomeiam mais calma, alegria ou alívio do que antes. Talvez algo tenha se acomodado; ou os sonhos estejam trazendo um respiro que falta ao dia. Para Jung, o sonho muitas vezes compensa a vida acordada.', alivia, aliviaAntes, ALIVIAM, 'calma, alegria ou alívio');
    else if (pesaAntes.p - pesa.p >= 0.2) tom = monta('menos', 'O peso diminuiu',
      'Sentimentos difíceis aparecem menos nos relatos do que antes. Pode ser que algo tenha se resolvido, ou que os relatos estejam mais curtos e digam menos do que você sentiu.', pesa, pesaAntes, PESAM, 'sentimentos difíceis');
    if (tom) hipoteses.push(tom);
  }

  // Uma pessoa em evidência (se já não está dita como tema acima).
  const ditos = [c1 && insiste ? c1.nome : '', v1?.tema || '', par?.a || '', par?.b || ''].filter(Boolean);
  const p1 = pessoas.find((p) => p.p >= 0.2 && p.p >= p.pAntes * 1.5 && !ditos.some((t) => mesmaImagem(t, p.nome)));
  if (p1) hipoteses.push({
    id: 'pessoa', nome: 'Alguém chegou mais perto',
    texto: `${q(p1.nome)} aparece mais do que costumava. Jung lia uma figura do sonho de dois jeitos: como a própria pessoa e a relação com ela, ou como um lado de quem sonha que tomou o seu rosto. Qual dos dois faz mais sentido, só você pode dizer.`,
    base: `em ${p1.n} dos últimos ${R} relatos (${pct(p1.p)}), contra ${pct(p1.pAntes)} antes`,
    sonhos: p1.datas.filter((i) => i >= corte).slice(-3).reverse().map(ref),
  });

  const k1 = calaram[0];
  if (k1) hipoteses.push({
    id: 'cede', nome: insiste ? 'Uma imagem cedeu lugar' : 'Algo saiu de cena',
    texto: `${q(k1.tema)} era frequente e parou de vir${insiste ? `, enquanto ${q(c1.nome)} ganhou espaço` : ''}. Pode ser que o assunto tenha se acomodado, ou que continue com outra imagem. O que some dos sonhos nem sempre terminou.`,
    base: `em ${pct(k1.pAntes)} dos sonhos de antes, em nenhum dos últimos ${R}; o último em ${dataDe(k1.ultimo)}`,
    sonhos: [ref(temas.find((t) => t.nome === k1.tema).datas.slice(-1)[0])],
  });

  // O sonho mais recente dentro da série: continua o que vinha ou sai dela?
  const u = ultimo.temas.map((t) => t.tema);
  const naSerie = u.filter((t) => { for (let i = corte; i < N - 1; i++) if (tem(i, t)) return true; return false; });
  const lugar = !u.length ? '' : naSerie.length
    ? `O sonho mais recente continua essa série, com ${juntar(naSerie.slice(0, 2).map(q))}${v1?.noUltimo ? `, e traz de volta ${q(v1.tema)}` : ''}.`
    : !c1 ? '' : 'O sonho mais recente sai do que vinha se repetindo: pode ser um desvio, ou o começo de outra coisa.';

  // O conjunto, numa frase de abertura.
  const novidade = novos.length >= 3 && novos.length > voltaram.length;
  const abre = insiste && v1 ? `Parece um momento de insistência e de retorno: os sonhos giram em torno de ${q(c1.nome)} e, ao mesmo tempo, algo que estava longe voltou a aparecer.`
    : insiste ? `Parece um momento de insistência: os sonhos voltam várias vezes a ${q(c1.nome)}, como quem ainda não terminou de olhar.`
      : novidade ? 'Parece um momento de abertura: chegam imagens que ainda não tinham aparecido no seu acervo, e nenhuma tomou o centro.'
        : v1 ? `Parece um momento de retorno: ${q(v1.tema)} voltou depois de ${v1.fora}, sem que um tema só tome conta.`
          : c1 ? 'Parece um momento de continuidade: os sonhos seguem perto do que já traziam antes, sem uma virada clara.' : '';
  const fecha = tom ? { pesa: 'O tom dos relatos pesa mais do que antes.', alivia: 'O tom dos relatos está mais leve do que antes.', menos: 'O tom dos relatos pesa menos do que antes.' }[tom.id] : '';
  if (!abre) return null;
  return { texto: [abre, lugar, fecha].filter(Boolean).join(' '), hipoteses: hipoteses.slice(0, 4) };
}
