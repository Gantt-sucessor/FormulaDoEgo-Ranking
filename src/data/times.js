// Os times do RPG. Para trocar um nome, uma cor ou o texto padrão, edite aqui.
// Os escudos ficam em public/escudos/ (PNG com fundo transparente). `escudo: null` = ainda sem imagem
// (o site mostra um brasão com as iniciais). Ao trocar uma imagem, mude o NOME do arquivo (cache).
//
// A descrição que aparece no site pode ser editada pelo Kuromi no Painel > Times;
// o campo `descricao` abaixo é só o texto padrão, usado enquanto ele não escrever nada.

const SEM_DESCRICAO = 'Sem descrição ainda.';

export const TIMES = [
  { id: 'bastard', nome: 'Bastard München', escudo: '/escudos/bastard-munchen.png', cor: '#d4a62a', lema: 'O time dos predadores.' },
  { id: 'ubers', nome: 'Ubers', escudo: '/escudos/ubers.png', cor: '#f5c518', lema: 'Tradição e título.' },
  { id: 'barcha', nome: 'FC Barcha', escudo: '/escudos/barcha.png', cor: '#3b82d6', lema: 'Futebol de posse e arte.' },
  { id: 'manshine', nome: 'Manshine City', escudo: '/escudos/manshine-city.png', cor: '#9fc3dc', lema: 'Controle total do jogo.' },
  { id: 'berserk', nome: 'Berserk Dortmund', escudo: '/escudos/berserk-dortmund.png', cor: '#ffe100', lema: 'Intensidade até o apito final.' },
  { id: 'pxg', nome: 'PXG', escudo: '/escudos/pxg.png', cor: '#e03a3a', lema: 'Os melhores vêm para cá.' },
  { id: 'lareal', nome: ' Re al', escudo: '/escudos/la-real.png', cor: '#3a63c4', lema: 'A realeza do futebol.' },
  { id: 'ajajax', nome: 'Ajajax', escudo: '/escudos/ajajax.png', cor: '#d4122b', lema: 'Formação e juventude.' },
  { id: 'arsenaly', nome: 'Arsenaly', escudo: '/escudos/arsenaly.png', cor: '#e03a3a', lema: 'Disparo certeiro.' },
  { id: 'marseille', nome: 'Marseille', escudo: '/escudos/marseille.png', cor: '#35b6e8', lema: 'Garra do sul.' },
  { id: 'bolos', nome: 'Bolos', escudo: '/escudos/bolos.png', cor: '#9d1f35', lema: 'Listras que não se esquecem.' },
  { id: 'chicorid', nome: 'Chicorid', escudo: '/escudos/chicorid.png', cor: '#c93a24', lema: 'Coração e raça.' },
  { id: 'rpb', nome: 'RPB', escudo: '/escudos/rpb.png', cor: '#dc0f3c', lema: 'Energia em campo.' },
  { id: 'portimon', nome: 'FC Portimon', escudo: '/escudos/portimon.png', cor: '#aab0b8', lema: 'Coroa e bola.' },
  { id: 'urawa', nome: 'Urawa Rubis', escudo: '/escudos/urawa-rubis.png', cor: '#e8203c', lema: 'Vermelho e preto, sempre.' },
  { id: 'kawasaki', nome: 'Kawasaki Breakerz', escudo: '/escudos/kawasaki-breakerz.png', cor: '#37a3df', lema: 'Quebrando defesas.' },
].map((t) => ({ descricao: SEM_DESCRICAO, ...t }));

export const TIMES_POR_ID = Object.fromEntries(TIMES.map((t) => [t.id, t]));

/** Descrição que o Kuromi escreveu, ou o texto padrão. */
export const descricaoDoTime = (time, descricoes = {}) => descricoes[time.id] || time.descricao;
