import { createArkhamScene } from './scene.js';
import { createArkhamAudio } from './audio.js';
import { createDieMaterial, dimDie } from './dice-look.js';
import { critical, tests, modes, kinds, shortcuts, counters, alerts } from './rules.js';
import * as sheet from './sheet.js';
import { toMarkdown, fromMarkdown, fileName } from './sheet-file.js';
import { toPdf } from './sheet-pdf.js';
import { paper, page } from './paper.js';

// Ficha do tema "Arkham" (horror cósmico, Call of Cthulhu).
// O tema decide tudo o que se vê e se ouve, e as regras do jogo. A física, as formas dos dados
// e a leitura do resultado ficam em src/core e não mudam de um tema para outro.
export default {
  id: 'arkham',
  title: 'Arkham',   // o nome do tema, para quando houver outros (o nome do app fica em src/version.js)
  css: new URL('./theme.css', import.meta.url).href,
  // fontes que precisam estar carregadas antes de pintar os números nos dados
  fonts: ['700 120px Cinzel', '400 16px "IM Fell English SC"', '400 16px "Special Elite"'],
  texts: {
    loading: 'Acendendo as velas…',
    hint: 'Toque na mesa para lançar',
    sound: 'Som',
    ambient: 'Ambiente',
    // na mesa compartilhada: quem conduz o jogo e o personagem de cada jogador
    guardian: 'Guardião',
    character: 'investigador'
  },
  // câmera, e a faixa no fundo da mesa reservada para as velas e o tomo
  view: { fov: 36, tilt: 22, reserveTop: .2 },

  createScene: createArkhamScene,   // mesa, luzes, objetos e a reação das velas aos críticos
  createAudio: createArkhamAudio,   // dado na madeira, vento, sussurros, presságios
  dieMaterial: createDieMaterial,   // como cada dado é pintado
  dimDie,                           // como fica o dado descartado (bônus e penalidade)

  // Regras de Call of Cthulhu (em rules.js): 01 é sucesso crítico e 100 é desastre, no d100; os níveis
  // de sucesso dos testes rolados pela ficha; os dados de bônus e de penalidade, que aparecem como opções
  // acima da bandeja quando o d100 está escolhido; o 1d3, rolado com um d6; os atalhos prontos (3d6,
  // 2d6+6…); os valores do investigador na mesa compartilhada (PV, SAN, Sorte e PM); e os alertas que
  // esses valores dão ao Guardião (perdas grandes de SAN e de PV).
  critical,
  tests,
  modes,
  kinds,
  shortcuts,
  counters,
  alerts,

  // A ficha do investigador (sheet.js): as duas épocas, as características, as perícias com os valores
  // da lista do livro e as contas; o arquivo em Markdown (sheet-file.js), que o app abre de volta; a
  // folha em PDF, para ler e imprimir (sheet-pdf.js); e o papel antigo em que ela aparece (paper.js). A
  // tela é src/character-sheet.js.
  sheet: { ...sheet, toMarkdown, fromMarkdown, fileName, toPdf: record => toPdf(record, { paper: page }), paper },

  // vibração em milissegundos (funciona no Android)
  haptics: { throw: 12, settle: 35, critical: [30, 60, 30, 60, 140], fumble: [260, 80, 120] }
};
