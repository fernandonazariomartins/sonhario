import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ehVazio, arrumarDoNotion } from '../lib/importar.js';
import { trocouDeTela } from '../lib/versao.js';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useEstado } from '../lib/estado.jsx';
import Logo from '../components/Logo.jsx';
import Assinatura from '../components/Assinatura.jsx';
import Entrar from './Entrar.jsx';
import { enderecoAcervo } from './Acervo.jsx';
import Contribuir from '../components/Contribuir.jsx';
import Lembrete from '../components/Lembrete.jsx';
import { CriarFrase, MostrarCodigo, Destrancar, ErroCofre, TrocarFrase, TrancarAcervo, JanelaCriptografia } from '../components/Cofre.jsx';
import JanelaIA from '../components/IA.jsx';
import Copia from '../components/Copia.jsx';
import EscolherModo from '../components/EscolherModo.jsx';
import { rotuloAba, convitePendente } from '../lib/compartilhar.js';
import { instalado } from '../lib/lembrete.js';
import { primeiraVezInstalado } from '../lib/instalar.js';
import { sairDaDemo } from '../lib/demo.js';
import { semViuvas } from '../lib/tipografia.js';
import { ehAdmin } from '../lib/admin.js';
import { useDiscreto, mudarDiscreto } from '../lib/discreto.js';
import { Mais, Mural, Faisca, Importar, Sair, Pontos, Sino, Mensagem, Voltar, Lixo, Pessoas, Cadeado, Ok, Olho, OlhoFechado, Documento } from '../components/Icones.jsx';

export default function AppLayout() {
  const { pronto, usuario, semConta, temLogin, aviso, sair, entrar, sonhos, lixeira, apagarVarios, salvarVarios, avisar, compartilhamentos, cofre, codigoRecuperacao, abertosNoBanco, demo, modo, mudarModo } = useEstado();
  const navegar = useNavigate();
  const comigoTodos = [...compartilhamentos.comigo, ...compartilhamentos.aguardando];
  const vazios = useMemo(() => sonhos.filter(ehVazio), [sonhos]);
  const doNotion = useMemo(() => arrumarDoNotion(sonhos), [sonhos]);
  const [arrumando, setArrumando] = useState(false);
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [janela, setJanela] = useState(''); // 'contribuir' | 'lembrete' | 'frase' | 'trancar' | 'ia' | 'copia'
  const caixaMenu = useRef(null);
  const discreto = useDiscreto();

  // A classe fica no <html> para valer também nas janelas; sai ao deixar o app (home).
  useEffect(() => {
    document.documentElement.classList.toggle('discreto', discreto);
    return () => document.documentElement.classList.remove('discreto');
  }, [discreto]);

  useEffect(() => { setMenu(false); setJanela(''); trocouDeTela(); }, [pathname]);

  // Primeira vez abrindo o app instalado: confirma que a instalação deu certo.
  useEffect(() => {
    if (pronto && (usuario || semConta || !temLogin) && primeiraVezInstalado()) avisar('Sonhário instalado. Sempre que acordar, é só abrir e gravar.');
  }, [pronto, usuario, semConta, temLogin, avisar]);

  // Página nova abre no topo; só o botão voltar do navegador devolve a rolagem de antes.
  const tipoNavegacao = useNavigationType();
  useEffect(() => { if (tipoNavegacao !== 'POP') window.scrollTo(0, 0); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Convite aberto sem login: guarda o endereço e volta para ele depois de entrar com Google.
  const DESTINO = 'sonhario:depois-de-entrar';
  useEffect(() => {
    if (!pronto) return;
    if (!usuario && temLogin && pathname.startsWith('/app/compartilhados')) sessionStorage.setItem(DESTINO, pathname);
    if (usuario) {
      const convite = convitePendente.pegar();
      if (convite) { navegar(convite, { replace: true }); return; }
      const destino = sessionStorage.getItem(DESTINO);
      if (destino) { sessionStorage.removeItem(DESTINO); if (destino !== pathname) navegar(destino, { replace: true }); }
    }
  }, [pronto, usuario, temLogin, pathname, navegar]);
  useEffect(() => {
    if (!menu) return;
    const fora = (e) => !caixaMenu.current?.contains(e.target) && setMenu(false);
    document.addEventListener('pointerdown', fora);
    return () => document.removeEventListener('pointerdown', fora);
  }, [menu]);

  if (!pronto) return <div style={{ padding: 40, color: 'var(--muted)' }}>Carregando…</div>;
  // Sem login: no navegador, a pessoa vê a home. No app instalado, vê a tela de entrar
  // (lá ainda dá para continuar sem conta e registrar o sonho na hora).
  if (temLogin && !usuario) {
    if (pathname.startsWith('/app/compartilhados')) sessionStorage.setItem(DESTINO, pathname);
    // O Emocionário funciona sem conta: vai para a versão pública.
    if (pathname.startsWith('/app/emocionario')) return <Navigate to={pathname.replace('/app', '') + location.search} replace />;
    if (!instalado()) return <Navigate to="/" replace />;
    if (!semConta) return <Entrar />;
  }

  const naCaptura = pathname === '/app' || pathname === '/app/';
  // O painel do administrador só mostra totais do banco: não precisa destrancar o acervo.
  const naPainel = pathname.startsWith('/app/painel');

  // Frase-senha: na primeira vez, antes de tudo (nenhum sonho pode sair aberto); num aparelho
  // novo, só para ler (a captura funciona trancada, porque guardar só precisa da chave pública).
  if (usuario) {
    if (cofre === 'sem-chaves') return <CriarFrase />;
    if (cofre === 'erro') return <ErroCofre />;
    if (codigoRecuperacao) return <MostrarCodigo />;
  }
  const pedeFrase = usuario && cofre === 'trancado' && !naCaptura && !naPainel;
  const podeLerAqui = !usuario || cofre === 'aberto' || cofre === 'indisponivel';
  const abrindoCofre = usuario && cofre === 'carregando' && !naCaptura && !naPainel;
  // Quem atende vê a aba como Pacientes (lá também ficam os amigos que compartilham).
  const rotulo = modo.atende ? 'Pacientes' : rotuloAba(comigoTodos);
  const aba = ({ isActive }) => 'aba' + (isActive ? ' ativa' : '');
  const abrir = (j) => { setMenu(false); setJanela(j); };
  // Sonhos que vieram do Notion com o cabeçalho ("# Sem título", "Data : …") dentro do relato.
  async function arrumarNotion() {
    setMenu(false);
    setArrumando(true);
    const n = doNotion.length;
    await salvarVarios(doNotion);
    setArrumando(false);
    avisar(n === 1 ? '1 sonho do Notion arrumado' : n + ' sonhos do Notion arrumados');
  }
  async function apagarVazios() {
    setMenu(false);
    const n = vazios.length;
    if (!confirm(`Mandar ${n === 1 ? '1 sonho vazio' : n + ' sonhos vazios'} para a lixeira? São os que não têm título, relato, áudio, temas nem amplificações. Ficam lá por 7 dias.`)) return;
    await apagarVarios(vazios.map((s) => s.id), n === 1 ? '1 sonho vazio na lixeira' : n + ' sonhos vazios na lixeira');
  }

  return (
    <div className="app-casca" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <header className="topo">
        <Logo para="/" ficar />
        <nav aria-label="Seções do app" className="abas" style={{ marginLeft: 'auto' }}>
          <NavLink to="/app" end aria-label="Novo sonho" className={({ isActive }) => 'aba' + (isActive ? ' ativa' : ' aba-novo')}><Mais size={16} /> <span className="esconde-celular">Novo</span></NavLink>
          <NavLink to={pathname.startsWith('/app/sonho') ? enderecoAcervo() : '/app/acervo'} aria-label="Acervo" className={({ isActive }) => aba({ isActive: isActive || pathname.startsWith('/app/sonho') })}><Mural size={16} /> <span className="esconde-pequeno">Acervo</span></NavLink>
          <NavLink to="/app/observacoes" aria-label="Observações" className={aba}><Faisca size={16} /> <span className="esconde-celular">Observações</span></NavLink>
          {(comigoTodos.length > 0 || modo.atende) && <NavLink to="/app/compartilhados" aria-label={rotulo} className={aba}><Pessoas size={16} /> <span className="esconde-celular">{rotulo}</span></NavLink>}
        </nav>
        <button type="button" className={'btn-icone btn-discreto' + (discreto ? ' ligado' : '')} aria-pressed={discreto}
          aria-label={discreto ? 'Modo discreto ligado. Mostrar os sonhos' : 'Modo discreto: embaçar os sonhos'} title={discreto ? 'Mostrar os sonhos' : 'Modo discreto'}
          onClick={() => { mudarDiscreto(!discreto); avisar(discreto ? 'Modo discreto desligado.' : 'Modo discreto: os sonhos ficam embaçados até você desligar.'); }}>
          {discreto ? <OlhoFechado /> : <Olho />}
        </button>
        <div ref={caixaMenu} style={{ position: 'relative' }}>
          <button type="button" className="btn-icone" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu" aria-label="Mais opções"><Pontos /></button>
          {menu && (
            <div className="menu" role="menu">
              <Link role="menuitem" className="menu-item" to="/app/importar"><Importar size={18} /> Importar sonhos</Link>
              {podeLerAqui && sonhos.length > 0 && <button role="menuitem" type="button" className="menu-item" onClick={() => abrir('copia')}><Importar size={18} /> Baixar cópia do acervo</button>}
              {podeLerAqui && sonhos.some((s) => s.temas?.length) && <Link role="menuitem" className="menu-item" to="/app/relatorio"><Documento size={18} /> Relatório de um tema (PDF)</Link>}
              <Link role="menuitem" className="menu-item" to="/" state={{ ficar: true }}><Voltar size={18} /> Página inicial</Link>
              {temLogin && <Link role="menuitem" className="menu-item" to="/app/pessoas"><Pessoas size={18} /> Pessoas com acesso{compartilhamentos.pedidos.length > 0 && <span style={{ marginLeft: 'auto', minWidth: 22, height: 22, padding: '0 6px', borderRadius: 999, background: 'var(--azul)', color: '#fff', fontSize: 12, fontWeight: 800, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{compartilhamentos.pedidos.length}</span>}</Link>}
              {temLogin && usuario && !modo.atende && compartilhamentos.comigo.length === 0 && compartilhamentos.aguardando.length === 0 && <Link role="menuitem" className="menu-item" to="/app/compartilhados"><Pessoas size={18} /> Compartilhados comigo</Link>}
              {temLogin && usuario && !demo && (
                <button role="menuitemcheckbox" aria-checked={modo.atende} type="button" className="menu-item" onClick={() => { setMenu(false); mudarModo(!modo.atende); avisar(modo.atende ? 'Modo terapeuta desligado. Os vínculos com pacientes continuam.' : 'Pronto: agora você tem a aba Pacientes.'); }}>
                  <Pessoas size={18} /> Atendo pacientes
                  <span aria-hidden="true" style={{ marginLeft: 'auto', width: 22, height: 22, borderRadius: 6, border: modo.atende ? 0 : '1.5px solid var(--line)', background: modo.atende ? 'var(--azul)' : 'transparent', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{modo.atende && <Ok size={14} />}</span>
                </button>
              )}
              <button role="menuitem" type="button" className="menu-item" onClick={() => abrir('lembrete')}><Sino size={18} /> Lembrete da manhã</button>
              {usuario && cofre === 'aberto' && <button role="menuitem" type="button" className="menu-item" onClick={() => abrir('cripto')}><Cadeado size={18} /> Criptografia</button>}
              {usuario && !demo && <button role="menuitem" type="button" className="menu-item" onClick={() => abrir('ia')}><Faisca size={18} /> Inteligência artificial</button>}
              <button role="menuitem" type="button" className="menu-item" onClick={() => abrir('contribuir')}><Mensagem size={18} /> Contribuir com uma ideia</button>
              <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '6px 4px' }} />
              {doNotion.length > 0 && <button role="menuitem" type="button" className="menu-item" onClick={arrumarNotion}><Importar size={18} /> Arrumar sonhos vindos do Notion ({doNotion.length})</button>}
              {vazios.length > 0 && <button role="menuitem" type="button" className="menu-item" onClick={apagarVazios}><Lixo size={18} /> Apagar sonhos vazios ({vazios.length})</button>}
              {ehAdmin(usuario) && !demo && <Link role="menuitem" className="menu-item" to="/app/painel"><Documento size={18} /> Painel</Link>}
              <Link role="menuitem" className="menu-item" to="/app/lixeira"><Lixo size={18} /> Lixeira{lixeira.length > 0 && <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--muted)' }}>{lixeira.length}</span>}</Link>
              {usuario ? (
                demo ? <button role="menuitem" type="button" className="menu-item" onClick={() => sairDaDemo('/')}><Sair size={18} /> Sair da demonstração</button>
                : <button role="menuitem" type="button" className="menu-item" onClick={sair}><Sair size={18} /> <span>Sair<br /><span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>{usuario.email}</span></span></button>
              ) : temLogin ? (
                <button role="menuitem" type="button" className="menu-item" onClick={entrar}>Entrar com Google</button>
              ) : <span className="menu-item" style={{ color: 'var(--muted)', fontWeight: 500, fontSize: 13 }}>Seus sonhos ficam neste aparelho.</span>}
            </div>
          )}
        </div>
      </header>
      {demo && (
        <div className="faixa-demo" role="note">
          <span>{semViuvas('Demonstração com sonhos inventados. Mexa à vontade: nada é salvo nem enviado.')}</span>
          <button type="button" onClick={() => sairDaDemo('/')}>Começar o meu</button>
        </div>
      )}
      {!naCaptura && pathname !== '/app/pessoas' && compartilhamentos.pedidos.length > 0 && (
        <button type="button" onClick={() => navegar('/app/pessoas')} style={{ border: 0, borderBottom: '1px solid #F3DDB5', background: 'var(--warn-bg)', color: 'var(--warn-ink)', padding: '10px 20px', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Pessoas size={16} /> {compartilhamentos.pedidos.length === 1 ? '1 pessoa abriu seu link e quer ver um sonho' : compartilhamentos.pedidos.length + ' pessoas abriram seu link e querem ver um sonho'} · <span style={{ textDecoration: 'underline' }}>ver pedidos</span>
        </button>
      )}
      {!naCaptura && abertosNoBanco > 0 && (
        <button type="button" onClick={() => setJanela('trancar')} style={{ border: 0, borderBottom: '1px solid var(--line)', background: 'var(--azul-claro)', color: 'var(--azul-escuro)', padding: '10px 20px', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', textAlign: 'center' }}>
          <Cadeado size={16} /> {abertosNoBanco === 1 ? '1 sonho de antes ainda está aberto no banco' : abertosNoBanco + ' sonhos de antes ainda estão abertos no banco'} · <span style={{ textDecoration: 'underline' }}>trancar</span>
        </button>
      )}
      {!naCaptura && doNotion.length > 0 && (
        <button type="button" disabled={arrumando} onClick={arrumarNotion} style={{ border: 0, borderBottom: '1px solid #F3DDB5', background: 'var(--warn-bg)', color: 'var(--warn-ink)', padding: '10px 20px', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, flexWrap: 'wrap', textAlign: 'center' }}>
          <Importar size={16} /> {doNotion.length === 1 ? '1 sonho veio do Notion com o cabeçalho no relato' : doNotion.length + ' sonhos vieram do Notion com o cabeçalho no relato'} · <span style={{ textDecoration: 'underline' }}>{arrumando ? 'arrumando…' : 'arrumar título e data'}</span>
        </button>
      )}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {pedeFrase ? <Destrancar /> : abrindoCofre ? <p style={{ padding: 40, color: 'var(--muted)' }}>Abrindo…</p> : <Suspense fallback={<p className="carregando-resto" role="status" style={{ padding: 40 }}><span className="girando" aria-hidden="true" />Abrindo…</p>}><Outlet /></Suspense>}
      </main>
      {!naCaptura && (
        <footer style={{ padding: '0 20px 108px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <Assinatura />
          <button type="button" className="btn btn-linha" onClick={() => setJanela('contribuir')}><Mensagem size={16} /> Contribuir com uma ideia</button>
        </footer>
      )}
      {!naCaptura && <Link to="/app" className="fab" aria-label="Novo sonho"><Mais size={26} w={2.6} /><span className="esconde-celular">Novo sonho</span></Link>}
      {janela === 'contribuir' && <Contribuir aoFechar={() => setJanela('')} />}
      {janela === 'lembrete' && <Lembrete aoFechar={() => setJanela('')} />}
      {janela === 'frase' && <TrocarFrase aoFechar={() => setJanela('')} />}
      {janela === 'cripto' && <JanelaCriptografia aoFechar={() => setJanela('')} aoTrocarFrase={() => setJanela('frase')} />}
      {janela === 'trancar' && <TrancarAcervo aoFechar={() => setJanela('')} />}
      {janela === 'ia' && <JanelaIA aoFechar={() => setJanela('')} />}
      {janela === 'copia' && <Copia aoFechar={() => setJanela('')} />}
      {/* Pergunta uma vez só, fora da captura (de manhã a pessoa abre o app para gravar). */}
      {usuario && !demo && cofre === 'aberto' && modo.carregado && modo.perguntar && !naCaptura && !janela && <EscolherModo />}
      {aviso && (
        <div className="toast" role="status" style={{ ...(naCaptura ? null : { bottom: 100 }), display: 'flex', alignItems: 'center', gap: 14 }}>
          <span>{aviso.msg}</span>
          {aviso.acao && <button type="button" onClick={aviso.acao.fn} style={{ border: 0, background: 'transparent', color: '#9CC8F5', fontSize: 14, fontWeight: 800, padding: 0, whiteSpace: 'nowrap' }}>{aviso.acao.rotulo}</button>}
        </div>
      )}
    </div>
  );
}
