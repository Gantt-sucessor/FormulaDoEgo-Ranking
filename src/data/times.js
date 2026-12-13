// Os times do RPG. Para trocar um nome, uma cor ou o texto de vantagem, edite aqui.
// Os escudos ficam em public/escudos/ (PNG com fundo transparente).
//
// ATENÇÃO: os textos de "vantagem" abaixo são EXEMPLOS (eu não conheço as regras de vocês).
// Troque pelo que cada time realmente oferece — a ideia é dar motivo para o jogador "almejar" um time.

export const TIMES = [
  {
    id: 'bastard',
    nome: 'Bastard München',
    escudo: '/escudos/bastard-munchen.png',
    cor: '#d4a62a',
    lema: 'O time dos predadores.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em finalização).',
  },
  {
    id: 'ubers',
    nome: 'Ubers',
    escudo: '/escudos/ubers.png',
    cor: '#f5c518',
    lema: 'Tradição e título.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em defesa).',
  },
  {
    id: 'barcha',
    nome: 'Barcha',
    escudo: '/escudos/barcha.png',
    cor: '#3b82d6',
    lema: 'Futebol de posse e arte.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em passe).',
  },
  {
    id: 'manshine',
    nome: 'Manshine City',
    escudo: '/escudos/manshine-city.png',
    cor: '#9fc3dc',
    lema: 'Controle total do jogo.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em estratégia).',
  },
  {
    id: 'berserk',
    nome: 'Berserk Dortmund',
    escudo: '/escudos/berserk-dortmund.png',
    cor: '#ffe100',
    lema: 'Intensidade até o apito final.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em velocidade).',
  },
  {
    id: 'pxg',
    nome: 'PXG',
    escudo: '/escudos/pxg.png',
    cor: '#e03a3a',
    lema: 'Os melhores vêm para cá.',
    vantagem: 'Vantagem do time: a definir (ex.: valor sobe mais rápido).',
  },
  {
    id: 'lareal',
    nome: 'La Real',
    escudo: '/escudos/la-real.png',
    cor: '#3a63c4',
    lema: 'A realeza do futebol.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em técnica).',
  },
  {
    id: 'ajajax',
    nome: 'Ajajax',
    escudo: '/escudos/ajajax.png',
    cor: '#d4122b',
    lema: 'Formação e juventude.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em evolução).',
  },
  {
    id: 'chelsky',
    nome: 'Chelsky',
    escudo: '/escudos/chelsky.png',
    cor: '#2f62cf',
    lema: 'Voo alto, bote certeiro.',
    vantagem: 'Vantagem do time: a definir (ex.: bônus em contra-ataque).',
  },
];

export const TIMES_POR_ID = Object.fromEntries(TIMES.map((t) => [t.id, t]));
