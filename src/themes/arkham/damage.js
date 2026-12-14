import { createFormulas, MAX_FIXED } from '../../core/formula.js';
import { kinds } from './rules.js';

// O dano de uma arma: do texto da ficha ("1d8 + DX", "1D10+2", "4D6/2D6/1D6") aos dados que vão para a mesa.
// O texto é livre, como na ficha de papel. O que o app entende vira dados e um número; o resto fica de fora da
// conta, e ele diz o que foi ("1d6 + fogo" rola 1d6 e lembra do fogo).

const F = createFormulas(kinds);

// Metade do Dano Extra, nas armas de arremesso e nos arcos: as regras consultadas não dizem como rolar metade de
// um dado, e o app não inventa: fica para a mesa.
const HALF = /(?:½|1\s*\/\s*2|metade\s+d[eoa])\s*(?:DX|BD)(?![a-z])|\b(?:DX|BD)\s*\/\s*2/gi;

// text: o dano, como está na ficha; bonus: o Dano Extra (DX) dela: '+1d4', '−2', 'Nenhum', ou null enquanto
// não dá para calcular. Devolve uma lista: quase sempre um dano só; numa espingarda, um para cada distância
// ("4D6/2D6/1D6"). Vazia: não há o que rolar. Cada um é { formula, max, rest, pierce }:
// formula: o que vai para a mesa, com o Dano Extra já dentro ("1d8 + 1d4"); max: o máximo dela;
// rest: o que ficou de fora da conta, ou '';
// pierce: o dano de um sucesso extremo com lâmina ou bala, que é o máximo mais uma jogada do dano da arma.
export function damageRolls(text, bonus) {
  const rolls = [], loose = [];
  const extra = bonus === null || bonus === undefined ? null : bonus === 'Nenhum' ? '' : signed(bonus);
  const half = extra === null ? 'metade do DX' : extra && `metade de ${bonus.replace(/^\+/, '')}`;
  // o que está entre parênteses é um lembrete de quem escreveu, e não entra na conta
  const notes = [], plain = String(text ?? '').replace(HALF, '½').replace(/\([^)]*\)/g, note => { notes.push(note); return ' '; });

  for (const option of plain.split(/\s*\/\s*|\s+ou\s+/i)) {
    let own = '', dice = '';   // os dados e os números da arma; e o Dano Extra
    const rest = [];
    for (const piece of pieces(option)) {
      const [, minus, word] = /^(−?)\s*(.*)$/.exec(piece), sign = minus ? '-' : '+';
      const die = /^(\d*)\s*d\s*(\d+)\s*(.*)$/i.exec(word);
      if (die) {
        own += `${sign}${die[1]}d${die[2]}`;
        if (die[3]) rest.push(die[3]);
      } else if (/^\d+$/.test(word)) own += sign + word;
      else if (/^(DX|BD)$/i.test(word) && !minus && extra !== null) dice += extra;
      else if (word === '½') half && rest.push(half);
      else rest.push(piece);
    }
    const full = F.parse(own + dice);
    if (!full) {   // "especial", ou dados que não cabem na mesa
      if (option.trim()) loose.push(option.trim());
      continue;
    }
    const max = F.max(full), alone = F.parse(own), top = alone ? alone.fixed + max : 0;
    rolls.push({
      formula: F.text(full), max, rest: rest.join(' + '),
      pierce: alone && Math.abs(top) <= MAX_FIXED ? F.text(F.withFixed(alone, top)) : null
    });
  }
  if (rolls.length) rolls[0].rest = [rolls[0].rest, ...loose, ...notes].filter(Boolean).join(' + ');
  return rolls;
}

// Há dados escritos, mesmo que não dê para rolar (mais de 8, ou um dado que não existe)?
export const hasDice = text => /\dd\d|\bd\d/i.test(String(text ?? '').replace(/\s+/g, ''));

// O número de "Defeito" de uma arma de fogo: num ataque, esse resultado ou um maior, e ela não dispara. O
// campo é livre ("96", "96-00", "00"): vale o primeiro número, e "00" é 100. null: não há.
export function malfunctionAt(text) {
  const m = /\d{1,3}/.exec(String(text ?? ''));
  if (!m) return null;
  const n = Number(m[0]) || 100;
  return n <= 100 ? n : null;
}

const signed = bonus => bonus.replace(/−/g, '-').replace(/^(?![+-])/, '+');

// "1d8 + 2 − 1" → ['1d8', '2', '−1']. Um traço só conta como menos antes de um número, de um dado ou do DX.
function pieces(text) {
  return text.replace(/[−–-]\s*(?=\d|d\d|DX\b|BD\b|½)/gi, '+−').split('+').map(p => p.trim()).filter(Boolean);
}
