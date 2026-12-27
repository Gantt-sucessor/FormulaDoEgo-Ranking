import { useEffect, useState } from 'react';
import { store, temSupabase, useRanking } from './lib/store.js';
import PainelRanking from './components/PainelRanking.jsx';
import Feed from './components/Feed.jsx';
import Times from './components/Times.jsx';
import Propostas from './components/Propostas.jsx';
import Admin from './components/Admin.jsx';
import LoginModal from './components/LoginModal.jsx';
import EasterEggEmpate from './components/EasterEggEmpate.jsx';

const useHash = () => {
  const [h, setH] = useState(() => location.hash.slice(1) || 'ranking');
  useEffect(() => {
    const f = () => setH(location.hash.slice(1) || 'ranking');
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return h;
};

export default function App() {
  const { jogadores, historico, transferencias, avisos, propostas, descricoes, aoVivo, carregando, erro, sessao } = useRanking();
  const [login, setLogin] = useState(false);
  const hash = useHash();

  const abas = [['ranking', 'Ranking'], ['times', 'Times'], ['propostas', 'Propostas'], ...(sessao.logado ? [['painel', 'Painel']] : [])];
  const aba = abas.some(([k]) => k === hash) ? hash : 'ranking';
  const abertas = propostas.filter((p) => p.status === 'aberta').length;

  return (
    <div className="mx-auto max-w-5xl px-3 pb-16 sm:px-5">
      {!temSupabase && (
        <p className="mt-3 rounded border border-ouro/50 bg-ouro/10 px-3 py-2 text-sm text-ouro">
          <b>MODO DEMONSTRAÇÃO</b> — os dados ficam só neste navegador. Abra o site em duas abas para ver o tempo real. Para valer de verdade, ligue o Supabase (veja o README).
        </p>
      )}
      <header className="flex flex-wrap items-center justify-between gap-3 py-4">
        <a href="#ranking" className="font-display text-xl uppercase tracking-[0.18em] sm:text-2xl">
          <span className="text-placar">Fórmula do Ego</span> <span className="text-mudo">/ Ranking</span>
        </a>
        {sessao.logado ? (
          <div className="flex items-center gap-2">
            <span className="rounded border border-ouro/60 px-2 py-0.5 text-xs font-bold uppercase tracking-widest text-ouro">Editor</span>
            <button className="botao botao-sec botao-mini" onClick={() => store.sair()}>Sair</button>
          </div>
        ) : (
          <button className="text-sm text-mudo underline decoration-dotted hover:text-suave" onClick={() => setLogin(true)}>Área do editor</button>
        )}
      </header>

      <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-linha" aria-label="Seções">
        {abas.map(([k, nome]) => (
          <a
            key={k}
            href={`#${k}`}
            aria-current={aba === k ? 'page' : undefined}
            className={`whitespace-nowrap border-b-2 px-4 py-2 text-sm font-bold uppercase tracking-widest ${aba === k ? 'border-placar text-texto' : 'border-transparent text-mudo hover:text-suave'}`}
          >
            {nome}
            {k === 'propostas' && abertas > 0 && <span className="ml-1.5 rounded-full bg-ouro px-1.5 text-[11px] text-black">{abertas}</span>}
          </a>
        ))}
      </nav>

      {erro && <p role="alert" className="mb-4 rounded border border-perigo/50 bg-perigo/10 px-3 py-2 text-sm text-perigo">{erro}</p>}

      {aba === 'ranking' && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,600px)_1fr]">
          <PainelRanking jogadores={jogadores} historico={historico} aoVivo={aoVivo} carregando={carregando} />
          <Feed historico={historico} transferencias={transferencias} avisos={avisos} jogadores={jogadores} podeEditar={sessao.logado} />
        </div>
      )}
      {aba === 'times' && <Times jogadores={jogadores} descricoes={descricoes} />}
      {aba === 'propostas' && <Propostas propostas={propostas} jogadores={jogadores} />}
      {aba === 'painel' && sessao.logado && <Admin jogadores={jogadores} propostas={propostas} descricoes={descricoes} />}

      <footer className="mt-12 text-center text-xs text-mudo">Projeto de fãs, sem fins lucrativos. Blue Lock é de seus respectivos autores.</footer>
      <EasterEggEmpate jogadores={jogadores} historico={historico} carregando={carregando} />
      {login && !sessao.logado && <LoginModal onFechar={() => setLogin(false)} />}
    </div>
  );
}
