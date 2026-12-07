import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useEstado } from '../lib/estado.jsx';
import { supabase } from '../lib/supabase.js';
import { ehAdmin } from '../lib/admin.js';
import { semViuvas } from '../lib/tipografia.js';
import { Restaurar, Copiar, Busca } from '../components/Icones.jsx';
import Avatar from '../components/Avatar.jsx';

// Painel do administrador (/app/painel): totais, e a lista de membros com nome, e-mail e números
// de uso. Nada do conteúdo dos sonhos aparece aqui.
const fmt = (n) => Number(n || 0).toLocaleString('pt-BR');
const plural = (n, um, varios) => `${fmt(n)} ${Number(n) === 1 ? um : varios}`;

function Quadro({ rotulo, valor, nota }) {
  return (
    <div className="painel" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span className="rotulo" style={{ fontSize: 11 }}>{rotulo}</span>
      <span style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.1, color: 'var(--ink)' }}>{fmt(valor)}</span>
      {nota && <span style={{ fontSize: 13, color: 'var(--muted)' }}>{nota}</span>}
    </div>
  );
}

function Linha({ rotulo, valor }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: '1px solid var(--line)' }}>
      <span style={{ color: 'var(--muted)' }}>{rotulo}</span>
      <strong>{valor}</strong>
    </div>
  );
}

function Barras({ dias, campo, titulo }) {
  const max = Math.max(1, ...dias.map((d) => d[campo]));
  const total = dias.reduce((t, d) => t + d[campo], 0);
  const curta = (d) => new Date(d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
  return (
    <div className="painel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <strong>{titulo}</strong>
        <span style={{ color: 'var(--muted)', fontSize: 13 }}>{fmt(total)} nos últimos 30 dias</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 120 }}>
        {dias.map((d) => (
          <div key={d.dia} title={`${curta(d.dia)}: ${fmt(d[campo])}`}
            style={{ flex: 1, minWidth: 0, height: d[campo] ? `${Math.max(4, (d[campo] / max) * 100)}%` : 2, background: d[campo] ? 'var(--ink)' : 'var(--line)', borderRadius: '3px 3px 0 0' }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--muted)' }}>
        <span>{curta(dias[0].dia)}</span><span>maior dia: {fmt(max)}</span><span>hoje</span>
      </div>
    </div>
  );
}

const quando = (t) => {
  if (!t) return '—';
  const dias = Math.floor((Date.now() - new Date(t)) / 864e5);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  if (dias < 30) return `há ${dias} dias`;
  return new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: '2-digit' }).replace('.', '');
};
const data = (t) => (t ? new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' }).replace('.', '') : '—');

const ORDENS = [
  ['entrou_em', 'Mais novos'],
  ['registros', 'Mais registros'],
  ['ultimo_registro', 'Registrou por último'],
  ['ultimo_acesso', 'Entrou por último'],
];

function Selo({ children }) {
  return <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: 'var(--cinza)', color: 'var(--ink)', whiteSpace: 'nowrap' }}>{children}</span>;
}

function Membros({ lista, avisar }) {
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState('entrou_em');
  const termo = busca.trim().toLowerCase();
  const vistos = lista
    .filter((m) => !termo || m.email.includes(termo) || m.nome.toLowerCase().includes(termo))
    .sort((a, b) => (ordem === 'registros' ? b.registros - a.registros : new Date(b[ordem] || 0) - new Date(a[ordem] || 0)));

  async function copiarEmails() {
    const texto = vistos.map((m) => m.email).join(', ');
    try { await navigator.clipboard.writeText(texto); avisar(vistos.length === 1 ? '1 e-mail copiado' : `${vistos.length} e-mails copiados`); }
    catch { prompt('Copie os e-mails:', texto); }
  }

  return (
    <div className="painel" style={{ overflow: 'hidden' }}>
      <div style={{ padding: '14px 16px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
        <strong style={{ marginRight: 'auto' }}>Membros <span style={{ color: 'var(--muted)', fontWeight: 500 }}>{fmt(vistos.length)}</span></strong>
        <label style={{ position: 'relative', flex: '1 1 200px', maxWidth: 260 }}>
          <span style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }}><Busca size={16} /></span>
          <input className="campo" style={{ paddingLeft: 32 }} type="search" placeholder="Nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Procurar membro" />
        </label>
        <select className="campo" style={{ width: 'auto' }} value={ordem} onChange={(e) => setOrdem(e.target.value)} aria-label="Ordenar">
          {ORDENS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}
        </select>
        <button type="button" className="btn btn-linha" onClick={copiarEmails} disabled={!vistos.length}><Copiar size={16} /> Copiar e-mails</button>
      </div>
      {vistos.map((m) => (
        <div key={m.email} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 16px', padding: '14px 16px', borderTop: '1px solid var(--line)' }}>
          <div style={{ flex: '1 1 260px', minWidth: 0, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar nome={m.nome || m.email} foto={m.foto} size={38} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.nome || 'Sem nome'}</div>
              <a href={'mailto:' + m.email} style={{ fontSize: 13, color: 'var(--muted)', wordBreak: 'break-all' }}>{m.email}</a>
            </div>
          </div>
          <div style={{ flex: '2 1 320px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(96px, 1fr))', gap: '6px 14px', fontSize: 13 }}>
            <div><div className="rotulo" style={{ fontSize: 10 }}>registros</div><strong style={{ fontSize: 16 }}>{fmt(m.registros)}</strong></div>
            <div><div className="rotulo" style={{ fontSize: 10 }}>último registro</div>{quando(m.ultimo_registro)}</div>
            <div><div className="rotulo" style={{ fontSize: 10 }}>entrou em</div>{data(m.entrou_em)}</div>
            <div><div className="rotulo" style={{ fontSize: 10 }}>último acesso</div>{quando(m.ultimo_acesso)}</div>
          </div>
          <div style={{ flex: '1 1 100%', display: 'flex', flexWrap: 'wrap', gap: 6, paddingLeft: 50 }}>
            {m.frase_senha && <Selo>frase-senha{m.nivel === 'avancado' ? ' · avançado' : m.nivel === 'basico' ? ' · básico' : ''}</Selo>}
            {m.atende && <Selo>atende pacientes</Selo>}
            {m.lembrete && <Selo>lembrete ligado</Selo>}
            {m.compartilhados > 0 && <Selo>{plural(m.compartilhados, 'sonho compartilhado', 'sonhos compartilhados')}</Selo>}
            {m.pessoas_com_acesso > 0 && <Selo>{plural(m.pessoas_com_acesso, 'pessoa com acesso', 'pessoas com acesso')}</Selo>}
            {m.primeiro_sonho && m.registros > 0 && <Selo>registros desde {new Date(m.primeiro_sonho).getFullYear()}</Selo>}
          </div>
        </div>
      ))}
      {!vistos.length && <p style={{ padding: 20, margin: 0, color: 'var(--muted)', borderTop: '1px solid var(--line)' }}>Ninguém com esse nome ou e-mail.</p>}
    </div>
  );
}

export default function Painel() {
  const { usuario, avisar } = useEstado();
  const [dados, setDados] = useState(null);
  const [membros, setMembros] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    const [r1, r2] = await Promise.all([supabase.rpc('painel_admin'), supabase.rpc('painel_admin_membros')]);
    const error = r1.error || r2.error;
    if (error) setErro(error.message === 'sem acesso' ? 'Esta conta não tem acesso ao painel.' : 'Não deu para carregar os números agora.');
    else { setDados(r1.data); setMembros(r2.data || []); }
    setCarregando(false);
  }, []);

  useEffect(() => { if (ehAdmin(usuario) && supabase) carregar(); }, [usuario, carregar]);

  // Para qualquer outra pessoa, o endereço simplesmente não existe.
  if (!ehAdmin(usuario)) return <Navigate to="/app" replace />;

  const d = dados;
  const f = d?.faixas || {};
  return (
    <div style={{ width: '100%', maxWidth: 880, margin: '0 auto', padding: '24px 20px 40px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <h1 className="titulo-m" style={{ marginRight: 'auto' }}>Painel</h1>
        <button type="button" className="btn btn-linha" onClick={carregar} disabled={carregando}><Restaurar size={16} /> {carregando ? 'Atualizando…' : 'Atualizar'}</button>
      </div>
      <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.6, maxWidth: 600 }}>
        {semViuvas('Só você vê esta página. Ela mostra quem tem conta e números de uso, nunca o conteúdo: relatos, temas e amplificações continuam trancados. Sonhos e anotações contam juntos como registros, porque o tipo também fica trancado.')}
      </p>

      {erro && <div className="painel" style={{ padding: 20, color: 'var(--danger)' }}>{erro}</div>}
      {!d && !erro && <p style={{ color: 'var(--muted)' }}>Carregando…</p>}

      {d && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
            <Quadro rotulo="Contas" valor={d.contas} nota={`+${fmt(d.contas_7d)} na semana · +${fmt(d.contas_30d)} no mês`} />
            <Quadro rotulo="Pessoas registrando" valor={d.com_registro} nota="com pelo menos 1 registro" />
            <Quadro rotulo="Ativas no mês" valor={d.registraram_30d} nota={`registraram algo · ${fmt(d.registraram_7d)} na semana`} />
            <Quadro rotulo="Registros" valor={d.registros} nota={`+${fmt(d.registros_7d)} na semana · ${fmt(d.registros_hoje)} hoje`} />
          </div>

          <Barras dias={d.por_dia} campo="registros" titulo="Registros novos por dia" />
          <Barras dias={d.por_dia} campo="contas" titulo="Contas novas por dia" />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12 }}>
            <div className="painel" style={{ padding: '14px 18px' }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>Tamanho dos acervos</strong>
              <Linha rotulo="Nenhum registro" valor={plural(f.zero, 'conta', 'contas')} />
              <Linha rotulo="1 a 9" valor={plural(f.ate9, 'conta', 'contas')} />
              <Linha rotulo="10 a 49" valor={plural(f.ate49, 'conta', 'contas')} />
              <Linha rotulo="50 a 199" valor={plural(f.ate199, 'conta', 'contas')} />
              <Linha rotulo="200 ou mais" valor={plural(f.mais, 'conta', 'contas')} />
            </div>
            <div className="painel" style={{ padding: '14px 18px' }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>Uso</strong>
              <Linha rotulo="Entraram na semana" valor={plural(d.entraram_7d, 'pessoa', 'pessoas')} />
              <Linha rotulo="Entraram no mês" valor={plural(d.entraram_30d, 'pessoa', 'pessoas')} />
              <Linha rotulo="Com frase-senha" valor={plural(d.frase_senha, 'conta', 'contas')} />
              <Linha rotulo="Atendem pacientes" valor={plural(d.atendem, 'pessoa', 'pessoas')} />
              <Linha rotulo="Lembrete da manhã ligado" valor={plural(d.lembretes, 'pessoa', 'pessoas')} />
              <Linha rotulo="Registros com áudio" valor={fmt(d.com_audio)} />
              <Linha rotulo="Registros compartilhados" valor={fmt(d.compartilhados)} />
              <Linha rotulo="Na lixeira" valor={fmt(d.na_lixeira)} />
            </div>
          </div>
          <Membros lista={membros} avisar={avisar} />

          <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
            {semViuvas(`Atualizado às ${new Date(d.gerado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. Quem usa sem conta não aparece aqui, porque os sonhos ficam só no aparelho.`)}
          </p>
        </>
      )}
    </div>
  );
}
