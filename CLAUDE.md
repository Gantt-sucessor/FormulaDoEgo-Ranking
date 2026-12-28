# Fórmula do Ego — Ranking (projeto novo, vazio)

Leia isto primeiro: é o contexto que veio da conversa sobre o projeto principal.

## O que é
- **Fórmula do Ego** é um sistema de RPG de mesa não oficial de **Blue Lock** (sem fins lucrativos). O site principal
  fica em `../FormulaDoEgo1.0` (Vite + React 19 + Tailwind v4, banco Supabase, deploy na Vercel). Pode ler o código de lá
  como referência de estilo, mas **não alterar** aquele projeto a partir daqui.
- Este projeto novo é o **ranking do pessoal do RPG**, no estilo do ranking da **Liga Neo** do anime/mangá Blue Lock.

## Decisões já tomadas
- Só **uma pessoa** edita o ranking: o **Kuromi** (kuromi_heart). Por isso os dados ficam em **um único arquivo separado**
  (sugestão: `src/data/ranking.js`), e a página só lê esse arquivo. Quem edita o ranking não mexe em mais nada.
- Atualizar o ranking = editar esse arquivo e publicar (commit + push). Se o Kuromi não usar git, a alternativa é guardar
  o ranking no Supabase com uma tela de edição protegida — **ainda não decidido**, perguntar ao usuário.

## Ainda em aberto (perguntar ao usuário antes de construir)
- Formato do ranking: colunas (posição, jogador, pontos, personagem/arma, histórico de variação…) e como os pontos são calculados.
- Se vai ser um site separado (domínio próprio) ou uma página linkada a partir do site principal.
- Se o ranking mostra uma lista única ou várias (por temporada/rodada).

## Como trabalhar com o usuário
- Responder sempre em **português do Brasil**, em linguagem simples, sem jargão desnecessário.
- Explicar o que mudou e o que ele precisa fazer (ex.: rodar um SQL, colocar um arquivo numa pasta).
- Não conseguir ver o resultado no navegador é a regra: dizer claramente que **não foi visto rodando**.
- O usuário pede para **commitar direto**; mas **push/publicar só com confirmação** (publica o site).
- Arquivos grandes (vídeo/áudio) pesam no git: avisar antes de commitar (GitHub avisa em 50 MB, recusa em 100 MB).
- Conteúdo de terceiros (mangá, vídeos do YouTube) pode ter direitos autorais: lembrar quando for site público.

## Identidade visual (herdar do site principal)
- Tema escuro azul: fundo `#070a10`, painéis `#0e121b`/`#151a26`, linhas `#232a3a`/`#343d53`, texto `#f2f5fb`,
  destaque azul `#2f62cf` (selo) e `#9cbcff` (placar), ouro `#e2b857`, ok `#5fd39a`, perigo `#ff7a7a`.
- Fontes: **Anton** (títulos) e **Barlow** (texto). Títulos em caixa-alta com espaçamento largo, painéis com sombra dura
  (`4px 4px 0 rgba(0,0,0,.55)`), cantos quase retos.
- O site principal é todo mobile-friendly (jogadores usam celular): o ranking também precisa ser.

## Armadilhas já encontradas no projeto principal
- Uma regra CSS global fora de `@layer` (`img, svg { max-width: 100% }`) vence classes do Tailwind como `max-w-[320px]`.
- `backdrop-filter` (ex.: `backdrop-blur`) num elemento prende filhos `position: fixed` dentro dele: modais devem ir
  para o `<body>` com `createPortal`.
- O service worker guarda `.png` em cache para sempre: ao trocar uma imagem, mude o nome ou use `?v=2`.
- Deploy a partir do git (Vercel): o que não estiver commitado não vai para o ar.

## Estado atual
App construído (Vite + React 19 + Tailwind v4 + Supabase), **só visto em prints do Edge headless**, nunca usado por pessoas de verdade.
- Decidido: ranking no **Supabase** com tempo real; login do editor via Supabase Auth + tabela `admins` + RLS (`supabase/schema.sql`). Sem chaves no `.env` roda em modo demonstração (localStorage, senha `demo`).
- Valores em dólar (`$`), contagem animada, linhas deslizam ao mudar de posição. Mesmo site, abas: Ranking / Times / Propostas / Painel (só editor).
- 16 times em `src/data/times.js` (Chelsky foi removido). Todos os 16 times têm escudo (`escudo: null` mostra brasão com iniciais, se um time novo ainda não tiver imagem). Descrição do time é editável pelo Kuromi (tabela `times_config`); foto do jogador vai para o bucket `fotos` (Storage). Exige rodar `supabase/02-fotos-e-descricoes.sql` e `03-transferencias.sql` (troca de time registrada; o ranking mostra [time antigo] ➜ [time novo] e ▲/▼ do valor).
- Valor: o Kuromi muda o valor (sobe/desce) no Painel > Valores, com **motivo** opcional que aparece no ranking e no feed. Proposta tem ajuste de valor por time (positivo sobe, negativo = perde; aplicado sozinho ao decidir, nunca abaixo de 0). SQL 04 e 05.
- Propostas: 1ª (jogador sem time) = escolhe entre 2 times; depois = manter ou trocar. Hoje **o Kuromi registra a decisão** do jogador; jogador decidir sozinho exigiria login por jogador (não feito).
- Pendente: criar projeto Supabase, rodar o SQL, criar usuário do Kuromi, deploy na Vercel. Ainda não houve push.
- Easter egg: **só** quando surge empate no **top 1** (valor acima de 0), `public/easter-egg-empate.mp4` toca para todos (`src/components/EasterEggEmpate.jsx`). Empate que já existia antes da estreia (`VALENDO_DESDE`) não conta.
- Empate de valor = mesma posição, sem pular números (1, 1, 2); o nome não desempata. Quem está com 0 não empata: segue a contagem (um número para cada).
- Quadro "Últimas atualizações": só o editor publica recado, edita o texto e apaga itens (`supabase/06-quadro-de-atualizacoes.sql`).
