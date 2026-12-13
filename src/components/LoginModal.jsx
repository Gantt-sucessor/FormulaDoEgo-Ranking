import { useState } from 'react';
import { createPortal } from 'react-dom';
import { store, temSupabase } from '../lib/store.js';

export default function LoginModal({ onFechar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await store.entrar(email.trim(), senha);
      onFechar();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  // Vai para o <body> para o fundo escuro cobrir a tela toda.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <form onSubmit={enviar} className="painel w-full max-w-sm p-5" role="dialog" aria-modal="true" aria-label="Entrar como editor">
        <h2 className="titulo-caixa mb-4">Área do editor</h2>
        {!temSupabase && <p className="mb-3 rounded border border-ouro/50 bg-ouro/10 p-2 text-sm text-ouro">Modo demonstração: use a senha <b>demo</b>.</p>}
        {temSupabase && (
          <div className="mb-3">
            <label className="rotulo" htmlFor="em">E-mail</label>
            <input id="em" className="campo" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
        )}
        <div className="mb-3">
          <label className="rotulo" htmlFor="sn">Senha</label>
          <input id="sn" className="campo" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoFocus={!temSupabase} />
        </div>
        {erro && <p role="alert" className="mb-3 text-sm text-perigo">{erro}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="botao botao-sec" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="botao" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
