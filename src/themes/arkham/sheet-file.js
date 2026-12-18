import {
  ERAS, IDENTITY, CHARACTERISTICS, SKILLS, EXTRAS, OCCUPATION, WEAPON, UNARMED, STORY, MONEY, MAX_EXTRAS, MAX_SKILL, MAX_SPEC,
  half, fifth, derived, skillRows, points, baseOf, valueOf, weaponSkills, weaponValue, writtenWeapons, wealth,
  emptySheet, cleanSheet, cleanText
} from './sheet.js';
import { counters as COUNTERS } from './rules.js';
import { cleanFace } from '../../lib/picture.js';

// A ficha do investigador num arquivo Markdown: para guardar, ler fora do app (as tabelas aparecem
// arrumadas em qualquer visualizador de Markdown, e dá para ler até no bloco de notas) e abrir de
// novo no app, em qualquer aparelho. Ao abrir, o app acha cada tabela pelo título da primeira coluna,
// cada coluna pelo título dela e cada texto (os antecedentes, o equipamento) pelo título que vem antes,
// então dá para mudar um número ou um texto num editor.

const MAX_NAME = 30;   // o mesmo limite do nome na mesa
const CHECK = /^(x|✓|✔|sim|s|yes|true|1)$/i;

const cell = v => String(v ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const line = cells => `| ${cells.map(cell).join(' | ')} |`;
const trio = v => (Number.isInteger(v) ? [v, half(v), fifth(v)] : ['', '', '']);
const label = c => (c.short === c.name ? c.name : `${c.short} (${c.name})`);
// Um texto de várias linhas. Uma linha que começa com # ou | ganha uma barra antes (\#), para não virar um
// título ou uma tabela; os dois espaços no fim fazem o visualizador quebrar a linha onde ela quebra.
const prose = text => (text || '').split('\n').map(row => row.replace(/^(?=[\\#|])/, '\\')).join('  \n').replace(/^ +$/gm, '');
const plain = row => row.replace(/^\\(?=[\\#|])/, '');

// record: { name, sheet, counters, face }, como guardado no aparelho (face: o retrato, que vai dentro do arquivo,
// como uma imagem em texto).
export function toMarkdown({ name, sheet, counters = {}, face }) {
  const era = ERAS.find(e => e.id === sheet.era) || ERAS[0];
  const d = derived(sheet), p = points(sheet);
  const out = [`# ${cell(name)}`, '',
    `${era.title}: ficha de Chamado de Cthulhu (7ª edição) feita no app BadLuck. Para usar no app, ` +
    'abra este arquivo pelo botão "Ficha". Os números e os textos podem ser mudados aqui mesmo.', ''];
  if (cleanFace(face)) out.push(`![Retrato](${face})`, '');
  const table = (head, align, rows) => out.push(line(head), line(align), ...rows.map(line), '');
  const num = ['---', '---:', '---:', '---:', '---:', ':---:'];

  out.push('## Identificação', '');
  table(['Campo', 'Valor'], ['---', '---'], [['Nome', name], ['Época', era.name], ...IDENTITY.map(f => [f.name, sheet.info[f.id] || ''])]);

  out.push('## Características', '');
  table(['Característica', 'Valor', 'Metade', 'Quinto'], num.slice(0, 4), CHARACTERISTICS.map(c => [label(c), ...trio(sheet.chars[c.id])]));

  out.push('## Valores derivados', '');
  table(['Valor', 'Máximo', 'Atual'], num.slice(0, 3), COUNTERS.map(c => [label(c), counters[c.id]?.max ?? '', counters[c.id]?.cur ?? '']));
  table(['Outros', 'Valor'], ['---', '---'], [
    ['SAN inicial', d.sanStart ?? ''], ['Movimento', d.move ?? ''], ['Dano Extra', d.damage ?? ''], ['Corpo', d.build ?? '']
  ]);

  // o valor da arma é o da perícia dela: quem quiser mudar, muda na tabela das perícias
  out.push('## Armas', '');
  const [who, skill, ...rest] = WEAPON;
  table([who.name, skill.name, 'Valor', 'Metade', 'Quinto', ...rest.map(f => f.name)], ['---', '---', '---:', '---:', '---:', ...rest.map(() => '---')],
    [UNARMED, ...writtenWeapons(sheet)].map(w => [w.name, w.skill, ...trio(weaponValue(sheet, w)), ...rest.map(f => w[f.id])]));

  out.push('## Perícias', '');
  table(['Perícia', 'Valor', 'Metade', 'Quinto', 'Inicial', 'Melhoria'], num, skillRows(sheet)
    .filter(r => !r.extra?.custom || r.extra.name)
    .map(r => [r.name, ...trio(valueOf(r.entry, r.base)), r.base ?? '', r.entry?.check ? 'x' : '']));

  out.push('## Pontos de perícia', '');
  table(['Pontos', 'Valor'], ['---', '---:'], [
    [`Ocupação (${p.formula.name})`, p.occupation ?? ''], ['Interesse pessoal (INT × 2)', p.personal ?? ''],
    ['Total', p.total], ['Distribuídos', p.spent]
  ]);

  out.push('## Antecedentes', '');
  for (const f of STORY) out.push(`### ${f.name}`, '', ...(sheet.story[f.id] ? [prose(sheet.story[f.id]), ''] : []));

  out.push('## Equipamento e pertences', '');
  if (sheet.gear) out.push(sheet.gear.split('\n').map(item => (item ? `- ${prose(item)}` : '')).join('\n'), '');

  // como nas perícias: "Inicial" é a conta do app, e um valor igual a ele conta como não escrito
  const made = wealth(sheet) || {};
  out.push('## Dinheiro e recursos', '');
  table(['Recurso', 'Valor', 'Inicial'], ['---', '---', '---'], MONEY.map(f => [f.name, sheet.money[f.id] || made[f.id], made[f.id]]));
  out.push('### Detalhes', '', ...(sheet.money.details ? [prose(sheet.money.details), ''] : []));
  return out.join('\n');
}

// O nome sugerido para o arquivo (type: 'md' ou 'pdf').
export const fileName = (name, type = 'md') => `${cleanText(name.replace(/[\\/:*?"<>|]+/g, ' ')) || 'investigador'} - ficha.${type}`;

const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const int = s => { const m = /^\s*(\d{1,4})\s*%?\s*$/.exec(s ?? ''); return m ? Number(m[1]) : null; };
const first = s => norm(s).split(/[\s(]/)[0];
const byLabel = (list, text) => list.find(c => first(text) === norm(c.short) || norm(text) === norm(c.name) || first(text) === norm(c.name));

// O texto de um arquivo → { name, sheet, counters, face? }; erro se não parece uma ficha. counters: os
// valores da tabela "Valores derivados" ({ id: { max, cur } }), como estão no arquivo; face: o retrato, se
// o arquivo tem um (a primeira imagem em texto que é um JPEG).
const PICTURE = /^!\[[^\]]*\]\((data:[^)\s]+)\)$/;
export function fromMarkdown(text) {
  const tables = [], texts = Object.create(null);   // texts: as linhas de cada texto, pelo título ("antecedentes/fobias e manias")
  let title = '', table = null, part = '', lines = null, face = '';
  for (const raw of String(text).replace(/^﻿/, '').split(/\r?\n/)) {
    const row = raw.trim(), head = /^(#{1,6})\s+(\S.*)$/.exec(row), picture = PICTURE.exec(row);
    if (picture) {   // uma imagem não é texto de nenhuma parte da ficha
      face ||= cleanFace(picture[1]);
      table = null;
      continue;
    }
    if (head) {
      const level = head[1].length, heading = head[2];
      if (!title && level === 1) title = heading;
      if (level < 3) part = norm(heading);
      lines = texts[level < 3 ? part : `${part}/${norm(heading)}`] ||= [];
    } else if (!row.startsWith('|')) lines?.push(row);
    if (!row.startsWith('|')) { table = null; continue; }
    const cells = row.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    if (!table) tables.push(table = { head: cells.map(norm), rows: [] });
    else if (!cells.every(c => /^:?-+:?$/.test(c))) table.rows.push(cells);
  }
  const find = test => tables.find(t => test(t.head)) || { head: [], rows: [] };
  const col = (t, name) => t.head.indexOf(name);
  const sheet = emptySheet(), counters = {};
  let name = cleanText(title, MAX_NAME), found = 0;

  const who = find(h => h[0] === 'campo');
  for (const [key, value = ''] of who.rows) {
    const k = norm(key);
    if (k === 'nome') name = cleanText(value, MAX_NAME) || name;
    else if (k === 'epoca') sheet.era = ERAS.find(e => norm(value) === norm(e.name) || norm(value).includes(e.id))?.id || sheet.era;
    else {
      const f = IDENTITY.find(f => norm(f.name) === k);
      if (f) sheet.info[f.id] = value;
    }
    found++;
  }

  const chars = find(h => h[0] === 'caracteristica');
  for (const r of chars.rows) {
    const c = byLabel(CHARACTERISTICS, r[0]), v = int(r[col(chars, 'valor')]);
    if (c && v !== null) { sheet.chars[c.id] = v; found++; }
  }

  const pools = find(h => h.includes('maximo') && h.includes('atual'));
  for (const r of pools.rows) {
    const c = byLabel(COUNTERS, r[0]), max = int(r[col(pools, 'maximo')]), cur = int(r[col(pools, 'atual')]);
    if (c && max !== null) { counters[c.id] = { max, cur: cur ?? max }; found++; }
  }

  const skills = find(h => h[0] === 'pericia');
  const [vi, bi, ci] = ['valor', 'inicial', 'melhoria'].map(n => col(skills, n));
  for (const r of skills.rows) {
    if (placeSkill(sheet, r[0], int(r[vi]), bi < 0 ? null : int(r[bi]), ci >= 0 && CHECK.test(r[ci] || ''))) found++;
  }

  const pts = find(h => h[0] === 'pontos');
  for (const r of pts.rows) {
    const m = /^ocupacao\s*\((.+)\)$/.exec(norm(r[0]));
    const f = m && OCCUPATION.find(f => norm(f.name) === m[1].trim());
    if (!f) continue;
    sheet.occupation = { formula: f.id };
    if (f.id === 'other' && int(r[col(pts, 'valor')]) !== null) sheet.occupation.points = int(r[col(pts, 'valor')]);
  }

  // as armas: o Desarmado, na primeira linha, é do app; o valor vem da perícia, e o do arquivo não conta
  const arms = find(h => h[0] === 'arma'), { here, rest } = weaponSkills(sheet);
  for (const [n, r] of arms.rows.entries()) {
    const weapon = {};
    WEAPON.forEach((f, i) => { const v = r[i ? col(arms, norm(f.name)) : 0]; if (v && !/^[-–—]+$/.test(v)) weapon[f.id] = v; });
    if (!Object.keys(weapon).length || (!n && norm(weapon.name) === norm(UNARMED.name))) continue;
    const skill = [...here, ...rest].find(s => norm(s.name) === norm(weapon.skill));
    if (skill) weapon.skill = skill.name;
    sheet.weapons.push(weapon);
    found++;
  }

  const read = key => (texts[key] || []).map(plain).join('\n');
  for (const f of STORY) if ((sheet.story[f.id] = read(`antecedentes/${norm(f.name)}`)).trim()) found++;
  sheet.gear = (texts['equipamento e pertences'] || []).map(row => plain(row.replace(/^[-*+]\s+/, ''))).join('\n');
  sheet.money.details = read('dinheiro e recursos/detalhes');

  const money = find(h => h[0] === 'recurso'), made = wealth(sheet) || {};
  for (const r of money.rows) {
    const f = MONEY.find(f => norm(f.name) === norm(r[0])), v = r[col(money, 'valor')];
    if (f && v && ![made[f.id], r[col(money, 'inicial')]].some(m => norm(m) === norm(v))) sheet.money[f.id] = v;
  }

  if (!found) throw new Error('Não parece uma ficha');
  return { name, sheet: cleanSheet(sheet), counters, ...(face && { face }) };
}

// Uma linha da tabela de perícias, no lugar certo da ficha: na perícia impressa com esse nome; na
// linha impressa de uma perícia com especialidade ("Ciência (Química)"), se ela ainda está livre; ou
// numa linha a mais, com o valor inicial da lista do livro (ou o da coluna "Inicial", se o nome não
// é da lista). O valor igual ao inicial fica sem nada escrito, como na ficha nova.
function placeSkill(sheet, text, value, base, check) {
  text = cleanText(text, MAX_SKILL + MAX_SPEC + 3);
  if (!text) return false;
  const n = norm(text), m = /^(.*?)\s*\((.+)\)$/.exec(text);
  const entry = b => ({ ...(value !== null && value !== b ? { value } : {}), ...(check ? { check: true } : {}) });
  const put = (skill, e) => {
    if (Object.keys(e).length) sheet.skills[skill.id] = e;
    return true;
  };
  const extra = e => {
    if (sheet.extra.length < MAX_EXTRAS) sheet.extra.push(e);
    return true;
  };
  const free = s => !sheet.skills[s.id]?.spec && !Number.isInteger(sheet.skills[s.id]?.value);

  const printed = SKILLS.find(s => norm(s.name) === n);
  if (printed && !sheet.skills[printed.id]) return put(printed, entry(baseOf(printed, sheet.chars)));
  const split = m && SKILLS.find(s => s.split && norm(s.stem || s.name) === norm(m[1]) && n !== norm(s.name));
  if (split && free(split)) return put(split, { ...entry(split.base), spec: cleanText(m[2], MAX_SPEC) });
  const known = EXTRAS.find(e => !e.custom && !e.split && norm(e.name) === n);
  if (known) return extra({ name: known.name, base: known.base, ...entry(known.base) });
  const plain = EXTRAS.find(e => e.split && norm(e.name) === n);
  const spec = m && EXTRAS.find(e => e.split && norm(e.stem || e.name) === norm(m[1]));
  const kind = plain || spec;
  if (kind) {
    return extra({ name: kind.name, base: kind.base, split: true, ...(kind.stem ? { stem: kind.stem } : {}),
      ...(plain ? {} : { spec: cleanText(m[2], MAX_SPEC) }), ...entry(kind.base) });
  }
  const b = base ?? 1;
  return extra({ name: cleanText(text, MAX_SKILL), base: b, custom: true, ...entry(b) });
}
