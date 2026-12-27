# Fórmula do Ego — Ranking

Ranking geral dos jogadores, no estilo da Liga Neo (Blue Lock). Todo mundo **vê** em tempo real; só o **editor** (Kuromi) altera.

## Testar agora (sem configurar nada)
```
npm install
npm run dev
```
Sem o arquivo `.env`, roda em **modo demonstração** (dados só no navegador). Senha do editor: `demo`. Abra em duas abas para ver o tempo real.

## Ligar de verdade (Supabase)
1. Crie um projeto no Supabase (pode ser um novo, separado do site principal).
2. **SQL Editor** → cole e rode `supabase/schema.sql` e, em seguida, `supabase/02-fotos-e-descricoes.sql` (fotos dos jogadores e descrição dos times) `supabase/03-transferencias.sql` (histórico de trocas de time) e `supabase/04-oferta-nas-propostas.sql` (valor que o time oferece na proposta) e `supabase/05-perda-de-valor.sql` (motivo das mudanças e proposta com perda de valor) e `supabase/06-quadro-de-atualizacoes.sql` (o editor escreve, edita e apaga no quadro de atualizações).
3. **Authentication → Providers → Email**: desligue "Allow new users to sign up" (ninguém mais cria conta).
4. **Authentication → Users → Add user**: e-mail + senha do Kuromi, marcando "Auto Confirm User".
5. No SQL Editor: `insert into public.admins (user_id) select id from auth.users where email = 'EMAIL_DO_KUROMI';`
6. Copie `.env.example` para `.env` e preencha URL e chave anon (Project Settings → API). Na Vercel, cadastre as mesmas duas variáveis.
7. `npm run build` / deploy.

## Onde editar o quê
- Times (nome, cor, escudo): `src/data/times.js`. A descrição de cada time o Kuromi edita no site (Painel → Times). Time sem escudo (`escudo: null`) mostra um brasão com iniciais.
- Escudos: `public/escudos/` (PNG transparente; ao trocar uma imagem, mude o nome do arquivo por causa do cache)
- Jogadores (com foto), valores, descrições e propostas: pelo site, logado como editor (aba **Painel**).
