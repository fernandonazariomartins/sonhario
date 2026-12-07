import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useEstado } from '../lib/estado.jsx';
import { supabase } from '../lib/supabase.js';
import { ehAdmin } from '../lib/admin.js';
import { semViuvas } from '../lib/tipografia.js';
import { Restaurar } from '../components/Icones.jsx';

// Painel do administrador (/app/painel). Só contagens: nenhum nome, e-mail ou sonho aparece aqui.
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

export default function Painel() {
  const { usuario } = useEstado();
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro('');
    const { data, error } = await supabase.rpc('painel_admin');
    if (error) setErro(error.message === 'sem acesso' ? 'Esta conta não tem acesso ao painel.' : 'Não deu para carregar os números agora.');
    else setDados(data);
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
        {semViuvas('Só você vê esta página. Ela mostra apenas totais: nenhum nome, e-mail ou sonho de ninguém. Sonhos e anotações contam juntos como registros, porque o tipo fica trancado.')}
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
          <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
            {semViuvas(`Atualizado às ${new Date(d.gerado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. Quem usa sem conta não aparece aqui, porque os sonhos ficam só no aparelho.`)}
          </p>
        </>
      )}
    </div>
  );
}
