import { characterKey, cleanCounters } from './core/counters.js';
import { closeOnBackdrop } from './lib/util.js';
import { packFace, cleanFace } from './lib/picture.js';

// A ficha do investigador: um formulário com as contas já feitas, aberto pelo botão "Ficha", no alto
// da tela, dentro e fora de uma mesa. O que a ficha tem e as contas são do tema (no Arkham,
// src/themes/arkham/sheet.js, o arquivo em Markdown, sheet-file.js, e o PDF, sheet-pdf.js); aqui fica
// a tela.
//
// Ela tem dois lados, como a de papel: na frente, as características, os valores, as armas e as
// perícias; no verso, os antecedentes, o equipamento e o dinheiro.
//
// O nome de uma perícia, de uma característica, da SAN ou da Sorte é um botão: um toque fecha a ficha e
// deixa o teste pronto na mesa de dados (main.js mostra, lança e diz o nível). Cada arma tem dois: o ataque,
// que é o teste da perícia dela, e o dano, que põe os dados do dano na mesa. Nada disso muda a ficha, a não
// ser a caixinha da evolução, que o app marca num sucesso e qualquer um desmarca.
//
// Cada ficha fica guardada no aparelho junto com os valores da mesa do mesmo investigador:
// saved.characters[chave do nome] = { name, counters, sheet, face }, o mesmo lugar que room-counters.js usa.
// face é o retrato (no alto da ficha): fica com o investigador, e não dentro da ficha, porque quem joga sem
// ficha também pode pôr um, para o marcador dele nos mapas da mesa.
// A ficha dá os máximos de PV, SAN, Sorte e PM; o valor atual de cada um é o contador da mesa, que a
// ficha mostra e deixa mudar. Na mesa, os valores do investigador com que a pessoa entrou vão para a
// mesa como pelo botão perto da bandeja; a ficha em si nunca sai do aparelho, a não ser num arquivo
// salvo de propósito.

const MAX_NAME = 30;          // o mesmo limite do nome na mesa (room-panel.js)
const SAVE_WAIT = 500;        // escrevendo, a ficha é guardada no máximo nesse ritmo
const MESSAGE_TIME = 5000;
const MAX_FILE = 300000;      // um arquivo maior que isso não é uma ficha
// iPhone e iPad (que diz ser um Mac, mas tem tela de toque): lá, um arquivo se salva pelo compartilhar
const APPLE_TOUCH = navigator.maxTouchPoints > 1 && /^(iP|Mac)/.test(navigator.platform);
const onScreen = () => new Promise(done => requestAnimationFrame(() => setTimeout(done)));   // o que mudou já aparece na tela

// rules: a ficha do tema (theme.sheet); list: os contadores do tema ({ id, short, name }); saved/save:
// o que a mesa guarda no aparelho (room-panel.js); playing(): o nome do investigador na mesa (null
// fora dela, e para o Guardião); onCounters(chave): os valores daquele investigador mudaram pela ficha;
// onFace(chave): o retrato dele mudou.
// onTest(teste, escolhido): o teste (ou o dano de uma arma) pronto, com os valores de agora, ou null (veja
// look); escolhido: acabou de ser tocado.
export function createCharacterSheet({ rules, list, saved, save, unlock, playing, onCounters, onFace, onTest }) {
  const $ = id => document.getElementById(id);
  const panel = $('charSheet'), card = $('charCard'), body = $('charBody'), message = $('charMsg'), fileInput = $('charFile'), sides = $('charSides');
  const faceButton = $('btnCharFace'), faceBox = $('charFaceBox'), faceFile = $('charFaceFile');
  const ids = list.map(c => c.id);
  if (!saved.characters || typeof saved.characters !== 'object') saved.characters = {};

  let key = '';          // a ficha à vista: a chave do nome em saved.characters ('' = ficha nova, ainda sem nome)
  let draft = null;      // a ficha nova: { name, sheet, counters }, guardada só quando ganha um nome
  let sheet = null;      // a ficha à vista (a guardada, ou a nova)
  let synced = null;     // rules.sheetCounters(sheet) da última vez que os valores da mesa acompanharam a ficha
  let dirty = false;     // a ficha à vista mudou desde que abriu: só então um investigador sem ficha ganha uma
  let saveTimer = 0, messageTimer = 0, painted = false;
  let making = false, waited = false;   // um PDF sendo feito; o iPhone já pediu um segundo toque
  let side = 'front', scrolls = {};     // o lado à vista, e onde cada lado tinha parado
  // o que está pronto para rolar: { key, id, next }, de qual ficha e o quê (os ids de rules.testOf); next: para que
  // dano o ataque leva, quando não é o de sempre (o de um sucesso extremo)
  let ready = null;
  let top = null, actionsBox = null;
  const updates = [];    // o que se refaz a cada número escrito: metade, quinto, os valores calculados…

  const record = () => (key && saved.characters[key] && typeof saved.characters[key] === 'object' ? saved.characters[key] : null);
  const holder = () => record() || draft;                     // quem guarda os valores da mesa desta ficha
  const values = () => cleanCounters(ids, holder()?.counters);
  const playingKey = () => (playing() ? characterKey(playing()) : '');
  const nameOf = k => saved.characters[k]?.name || k;

  /* ------------------------------------------------------------ elementos */
  function h(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === undefined || v === null) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (/^(data-|aria-)/.test(k) || k === 'role' || k === 'list' || k === 'autocapitalize') {
        if (v !== false) e.setAttribute(k, v === true ? '' : v);
      } else e[k] = v;
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) e.append(kid);
    return e;
  }
  const note = text => h('p', { class: 'table-note', text });
  const section = (title, ...kids) => h('section', { class: 'cs-section' }, h('h2', { class: 'cs-title', text: title }), ...kids);
  const number = (k, value, label, placeholder = '') => h('input', {
    class: 'cs-num', 'data-k': k, value: Number.isInteger(value) ? String(value) : '', inputMode: 'numeric', pattern: '[0-9]*',
    maxLength: 3, autocomplete: 'off', enterKeyHint: 'next', placeholder, 'aria-label': label
  });
  const text = (k, value, label, props = {}) => h('input', {
    class: 'cs-text', 'data-k': k, value: value || '', autocomplete: 'off', spellcheck: false, autocapitalize: 'sentences',
    enterKeyHint: 'next', 'aria-label': label, ...props
  });
  // um campo de várias linhas, que cresce com o texto (a caixa em volta guarda uma cópia dele: app.css)
  const area = (k, value, label, maxLength, placeholder, rows = 2) => h('div', { class: 'cs-grow', 'data-text': value || '' }, h('textarea', {
    class: 'cs-area', 'data-k': k, value: value || '', rows, maxLength, placeholder, autocapitalize: 'sentences', 'aria-label': label
  }));
  // um nome que se toca para rolar, com um dadinho na frente (id: rules.testOf). Fora do Tab: quem preenche a
  // ficha no computador continua indo de campo em campo
  const roller = (id, name, className, ...kids) =>
    h('button', { type: 'button', class: `cs-roll ${className}`, 'data-roll': id, tabIndex: -1, 'aria-label': `Rolar ${name}` }, ...kids);
  // a metade e o quinto, um em cima do outro, ao lado do valor (como na ficha de papel)
  function halves() {
    const a = h('i'), b = h('i'), el = h('span', { class: 'cs-hf', 'aria-hidden': 'true' }, a, b);
    return { el, set(v) { a.textContent = Number.isInteger(v) ? rules.half(v) : ''; b.textContent = Number.isInteger(v) ? rules.fifth(v) : ''; } };
  }

  /* ------------------------------------------------------------ a tela */
  function build(keep = false) {
    const scroll = card.scrollTop;
    updates.length = 0;
    body.replaceChildren(top = head(), ...(side === 'back' ? [story(), gear(), money()]
      : [identity(), characteristics(), pools(), weapons(), skills(), turnOver()]), actionsBox = actions());
    for (const b of sides.children) b.setAttribute('aria-pressed', String(b.dataset.side === side));
    body.dataset.side = side;
    showFace();
    refresh();
    card.scrollTop = keep ? scroll : 0;
  }
  const refresh = () => { arms = null; for (const f of updates) f(); };
  // o que todas as armas leem da ficha, calculado uma vez só a cada número escrito: as perícias e o Dano Extra
  let arms = null;
  const armed = () => (arms ||= { skills: rules.weaponSkills(sheet), bonus: rules.derived(sheet).damage });
  // o alto (qual ficha e a época) e o fim (os botões) mudam quando a ficha ganha ou troca de nome
  function renderEnds() {
    top.replaceWith(top = head());
    actionsBox.replaceWith(actionsBox = actions());
  }

  function head() {
    const pick = h('select', { class: 'cs-pick', 'data-k': 'pick', 'aria-label': 'Escolher a ficha' });
    const mine = playingKey();
    const keys = Object.keys(saved.characters)
      .filter(k => saved.characters[k] && typeof saved.characters[k] === 'object' && (saved.characters[k].sheet || k === key || k === mine))
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'pt-BR'));
    for (const k of keys) pick.append(h('option', { value: k, text: nameOf(k) + (k === mine ? ' · na mesa' : '') }));
    pick.append(h('option', { value: '', text: '＋ Ficha nova' }));
    pick.value = key;
    const era = rules.ERAS.find(e => e.id === sheet.era) || rules.ERAS[0], who = h('label', { class: 'field' }, h('span', { text: 'Ficha de' }), pick);
    if (side === 'back') {
      return h('div', { class: 'cs-top' }, who,
        key ? null : note('Ficha nova: para ela ficar guardada neste aparelho, escreva o nome do investigador na frente.'));
    }
    return h('div', { class: 'cs-top' }, who,
      h('div', { class: 'cs-eras', role: 'group', 'aria-label': 'Época' },
        rules.ERAS.map(e => h('button', { type: 'button', class: 'toggle cs-era', 'data-era': e.id, 'aria-pressed': String(e === era), text: e.name }))),
      h('p', { class: 'cs-era-title', text: era.title }),
      key && key === mine ? note(`Na mesa como ${nameOf(key)}: o PV, a SAN, a Sorte e o PM desta ficha são os da mesa.`)
        : !key ? note('Ficha nova: escreva o nome do investigador para ela ficar guardada neste aparelho.') : null);
  }

  function identity() {
    const rec = record(), locked = !!key && key === playingKey();
    const name = text('name', rec ? rec.name : draft.name, 'Nome do investigador',
      { maxLength: MAX_NAME, autocapitalize: 'words', readOnly: locked, placeholder: 'Nome do investigador' });
    const field = (label, input, wide, hint) =>
      h('label', { class: `field${wide ? ' is-wide' : ''}` }, h('span', { text: label }), input, hint ? h('small', { class: 'cs-hint', text: hint }) : null);
    return section('Identificação', h('div', { class: 'cs-fields' },
      field('Nome', name, true, locked ? 'É o nome da mesa: para trocar, saia dela.' : ''),
      rules.IDENTITY.map(f => field(f.name, f.number
        ? number(`info:${f.id}`, Number(sheet.info[f.id] ?? NaN), f.name)
        : text(`info:${f.id}`, sheet.info[f.id], f.name, { maxLength: 60 }), f.wide))));
  }

  function characteristics() {
    const grid = h('div', { class: 'cs-chars' });
    for (const c of rules.CHARACTERISTICS) {
      const hf = halves();
      updates.push(() => hf.set(sheet.chars[c.id]));
      grid.append(h('div', { class: 'cs-char' },
        roller(`char:${c.id}`, c.name, 'cs-char-head', h('b', { text: c.short }), h('small', { text: c.name })),
        h('span', { class: 'cs-char-line' }, number(`char:${c.id}`, sheet.chars[c.id], c.name), hf.el)));
    }
    const move = h('b', { class: 'cs-fixed' });
    updates.push(() => { move.textContent = rules.derived(sheet).move ?? '—'; });
    grid.append(h('div', { class: 'cs-char is-fixed' },
      h('span', { class: 'cs-char-head' }, h('b', { text: 'MOV' }), h('small', { text: 'Movimento' })),
      h('span', { class: 'cs-char-line' }, move)));
    return section('Características', grid, note('Para rolar um teste, toque no nome com o dadinho: aqui, na SAN, na Sorte e nas perícias. '
      + 'Ao lado de cada valor, a metade e o quinto. O Movimento sai da FOR, da DES, do TAM e da idade.'));
  }

  // PV, SAN, Sorte e PM: o valor atual (o da mesa) e o máximo, que sai da ficha.
  function pools() {
    const grid = h('div', { class: 'cs-pools' });
    for (const c of list) {
      const input = number(`cur:${c.id}`, null, `${c.name}, valor atual`), max = h('span', { class: 'cs-max' }), sub = h('small', { class: 'cs-sub' });
      updates.push(() => {
        const now = values()[c.id], made = rules.sheetCounters(sheet)[c.id], limit = made?.max ?? now?.max ?? null;
        max.textContent = limit === null ? '' : `de ${limit}`;
        input.disabled = limit === null;
        input.placeholder = made?.start != null ? String(made.start) : '—';
        if (document.activeElement !== input) input.value = now ? String(now.cur) : '';
        if (c.id === 'san') {
          const start = rules.derived(sheet).sanStart;
          sub.textContent = start === null ? '' : `inicial ${start}`;
        }
      });
      const id = `cur:${c.id}`, head = [h('b', { text: c.short }), c.short !== c.name ? h('small', { text: c.name }) : null];
      grid.append(h('div', { class: 'cs-pool' },
        rules.testOf(sheet, {}, id) ? roller(id, c.name, 'cs-char-head', ...head) : h('span', { class: 'cs-char-head' }, ...head),
        h('span', { class: 'cs-pool-line' }, input, max), sub));
    }
    const stats = h('div', { class: 'cs-stats' });
    const cells = rules.combat(sheet).map(([name]) => {
      const v = h('b');
      stats.append(h('span', { class: 'cs-stat' }, h('small', { text: name }), v));
      return v;
    });
    updates.push(() => rules.combat(sheet).forEach(([, v], i) => { cells[i].textContent = v ?? '—'; }));
    return section('Valores', grid,
      note('O máximo sai das características (a SAN máxima é 99 menos o Mythos de Cthulhu). Escreva a Sorte rolada; o resto começa sozinho, e o atual muda no jogo.'),
      h('h2', { class: 'cs-title', text: 'Combate' }), stats);
  }

  // As armas: o Desarmado, que todo mundo tem, e as escritas na ficha. O valor, a metade e o quinto de
  // cada uma são os da perícia que ela usa.
  function weapons() {
    return section('Armas', h('div', { class: 'cs-weapons' }, unarmed(), sheet.weapons.map(weaponCard)),
      h('button', { type: 'button', class: 'sheet-save is-quiet cs-more', 'data-act': 'weapon', text: '＋ Adicionar arma' }),
      note('"Ataque" rola a perícia da arma, e "Dano" põe os dados do dano na mesa. O valor de cada arma é o da perícia que ela usa. '
        + 'No dano, escreva dados, como 1d8 + DX: o DX é o Dano Extra, e o app faz a conta.'));
  }

  // o valor de uma arma, com a metade e o quinto, sempre em dia com a ficha
  function weaponValue(weapon) {
    const value = h('b', { class: 'cs-fixed' }), hf = halves();
    updates.push(() => {
      const v = rules.weaponValue(sheet, weapon, armed().skills);
      value.textContent = v ?? '—';
      hf.set(v);
    });
    return [value, hf.el];
  }
  // Os dois botões de uma arma: o ataque, quando ela já tem uma perícia, e o dano, quando há dados escritos. No
  // do dano, a conta já vem com o Dano Extra.
  function weaponRolls(id, weapon) {
    const shown = h('b'), damage = roller(`damage:${id}`, 'o dano', '', h('span', {}, 'Dano ', shown));
    const attack = roller(`weapon:${id}`, 'o ataque', '', h('span', { text: 'Ataque' }));
    const row = h('div', { class: 'cs-weapon-rolls' }, attack, damage);
    updates.push(() => {
      const { skills, bonus } = armed();
      attack.hidden = rules.weaponValue(sheet, weapon, skills) === null;
      damage.hidden = !rules.hasDamage(weapon, bonus);
      row.hidden = attack.hidden && damage.hidden;
      shown.textContent = rules.damageWith(weapon.damage, bonus) ?? weapon.damage ?? '';
    });
    return row;
  }

  function unarmed() {
    const { name, skill, attacks } = rules.UNARMED;
    return h('div', { class: 'cs-weapon' },
      h('div', { class: 'cs-weapon-top' },
        h('span', { class: 'cs-weapon-name' }, name, ' ', h('small', { text: `${skill} · ${attacks}\u00a0ataque` })), ...weaponValue(rules.UNARMED), h('span')),
      weaponRolls('unarmed', rules.UNARMED));
  }

  function weaponCard(weapon) {
    const k = `weapon:${weapon.id}`, [name, skill, ...fields] = rules.WEAPON;
    const pick = h('select', { class: 'cs-weapon-skill', 'data-k': `${k}:${skill.id}`, 'aria-label': 'Perícia da arma' });
    let listed = '';
    updates.push(() => {
      // a lista muda quando a ficha ganha, perde ou troca o nome de uma perícia de combate
      const { here, rest } = armed().skills, lost = weapon.skill && ![...here, ...rest].some(s => s.name === weapon.skill) ? weapon.skill : '';
      const now = JSON.stringify([here.map(s => s.name), lost]);
      if (now !== listed) {
        listed = now;
        pick.replaceChildren(h('option', { value: '', text: 'Perícia…' }), ...(lost ? [h('option', { value: lost, text: `${lost} (fora da ficha)` })] : []),
          h('optgroup', { label: 'Na ficha' }, here.map(s => h('option', { value: s.name, text: s.name }))),
          h('optgroup', { label: 'Fora da ficha, com o valor inicial' }, rest.map(s => h('option', { value: s.name, text: `${s.name} · ${rules.pct(s.value)}` }))));
      }
      pick.value = weapon.skill || '';
    });
    return h('div', { class: 'cs-weapon' },
      h('div', { class: 'cs-weapon-top' },
        text(`${k}:${name.id}`, weapon.name, 'Nome da arma', { maxLength: name.max, placeholder: 'nome da arma' }), ...weaponValue(weapon),
        h('button', { type: 'button', class: 'cs-remove', 'data-drop': weapon.id, 'aria-label': `Tirar ${weapon.name || 'esta arma'}`, text: '×' })),
      pick,
      h('div', { class: 'cs-weapon-fields' }, fields.map(f => h('label', { class: 'field' }, h('span', { text: f.name }),
        text(`${k}:${f.id}`, weapon[f.id], `${f.name} da arma`, { maxLength: f.max, autocapitalize: 'off' })))),
      weaponRolls(weapon.id, weapon));
  }

  // o fim da frente: o caminho para o verso
  const turnOver = () => h('button', { type: 'button', class: 'sheet-save', 'data-side': 'back', text: 'Verso: antecedentes, equipamento e dinheiro' });

  function story() {
    return section('Antecedentes', h('div', { class: 'cs-story' }, rules.STORY.map(f =>
      h('label', { class: 'field' }, h('span', { text: f.name }), area(`story:${f.id}`, sheet.story[f.id], f.name, rules.MAX_STORY, f.hint)))),
    note('Os quatro últimos costumam ficar em branco no começo: quem os preenche é o jogo.'));
  }

  const gear = () => section('Equipamento e pertences',
    area('gear', sheet.gear, 'Equipamento e pertences', rules.MAX_GEAR, 'um item por linha: lanterna, caderno, isqueiro…', 5));

  function money() {
    const made = rules.wealth(sheet);
    return section('Dinheiro e recursos', h('div', { class: 'cs-fields cs-money' },
      rules.MONEY.map(f => h('label', { class: `field${f.wide ? ' is-wide' : ''}` }, h('span', { text: f.name }),
        text(`money:${f.id}`, sheet.money[f.id], f.name, { maxLength: rules.MAX_MONEY, placeholder: made?.[f.id] ?? '—' }))),
      h('label', { class: 'field is-wide' }, h('span', { text: 'Detalhes' }),
        area('money:details', sheet.money.details, 'Detalhes do dinheiro e dos recursos', rules.MAX_DETAILS, 'de que é feito o patrimônio: casa, carro, investimentos…'))),
    note(made ? 'Em branco, vale o que está apagado: o começo, pelo Nível de Crédito e pela época. Quando mudar, escreva por cima. Uma compra até o Nível de gastos não precisa ser anotada.'
      : 'O começo sai do Nível de Crédito: escreva o valor dele nas perícias, na frente da ficha, e a conta aparece aqui.'));
  }

  function skills() {
    const formula = h('select', { class: 'cs-formula', 'data-k': 'occ:formula', 'aria-label': 'Fórmula dos pontos de ocupação' },
      rules.OCCUPATION.map(f => h('option', { value: f.id, text: f.name })));
    formula.value = sheet.occupation.formula;
    const own = number('occ:points', sheet.occupation.points, 'Pontos de ocupação');
    own.maxLength = 4;
    const occupation = h('b'), personal = h('b'), spent = h('b'), left = h('span', { class: 'cs-left' });
    updates.push(() => {
      const p = rules.points(sheet), other = p.formula.id === 'other', rest = p.total - p.spent;
      own.hidden = !other;
      occupation.hidden = other;
      occupation.textContent = p.occupation ?? '—';
      personal.textContent = p.personal ?? '—';
      spent.textContent = `${p.spent} / ${p.total}`;
      left.textContent = rest >= 0 ? `sobram ${rest}` : `passou ${-rest}`;
      left.classList.toggle('is-over', rest < 0);
    });
    const pointsBox = h('div', { class: 'cs-points' },
      h('span', { class: 'cs-points-name' }, 'Ocupação', formula), h('span', { class: 'cs-points-value' }, own, occupation),
      h('span', { class: 'cs-points-name', text: 'Interesse pessoal (INT\u00a0×\u00a02)' }), h('span', { class: 'cs-points-value' }, personal),
      h('span', { class: 'cs-points-name', text: 'Distribuídos' }), h('span', { class: 'cs-points-value' }, spent, left));

    const rows = h('div', { class: 'cs-skills' }, rules.skillRows(sheet).map(skillRow));
    const add = h('select', { class: 'cs-add', 'data-k': 'add', 'aria-label': 'Adicionar perícia' }, h('option', { value: '', text: '＋ Adicionar perícia' }));
    const groups = new Map();
    rules.EXTRAS.forEach((e, i) => {
      if (e.era && e.era !== sheet.era) return;
      if (!groups.has(e.group)) add.append(groups.set(e.group, h('optgroup', { label: e.group })).get(e.group));
      groups.get(e.group).append(h('option', { value: String(i), text: e.label }));
    });
    return section('Perícias',
      note('Toque no nome para rolar o teste. Em branco, a perícia fica com o valor inicial. Os pontos distribuídos são o que passa do inicial (o Mythos de Cthulhu não conta). '
        + 'A caixinha marca a perícia usada com sucesso, para a evolução: o app marca num teste que deu certo, e você marca ou desmarca quando quiser.'),
      pointsBox, rows, add);
  }

  function skillRow({ skill, extra, entry }) {
    const item = skill || extra, k = skill ? `skill:${skill.id}` : `extra:${extra.id}`;
    const entryOf = () => (skill ? sheet.skills[skill.id] : extra);
    const baseOf = () => (skill ? rules.baseOf(skill, sheet.chars) : extra.base);
    const title = rules.nameWith(item, entry?.spec) || 'perícia';
    const check = item.noCheck ? h('span') : h('input', {
      type: 'checkbox', class: 'cs-check', 'data-k': `${k}:check`, checked: !!entry?.check, 'aria-label': `${title}: usada com sucesso`
    });
    let name;
    if (extra?.custom) {   // o nome é um campo: quem rola é só o dadinho
      name = h('span', { class: 'cs-skill-name is-custom' }, roller(k, title, ''),
        text(`${k}:name`, extra.name, 'Nome da perícia', { maxLength: rules.MAX_SKILL, placeholder: 'nome da perícia' }));
    } else {
      name = h('span', { class: 'cs-skill-name' },
        // numa coluna estreita, "Rifles/Espingardas" quebra depois da barra (o \u200b), e não no meio da palavra
        roller(k, title, 'cs-skill-label', h('span', {}, (item.split ? item.stem || item.name : item.name).replace('/', '/\u200b'), ' ',
          h('small', { text: skill ? rules.baseText(skill) : rules.pct(extra.base) }))),
        item.split ? text(`${k}:spec`, entry?.spec, `${item.stem || item.name}: especialidade`, {
          class: 'cs-text cs-spec', maxLength: rules.MAX_SPEC, placeholder: 'especialidade', list: skill?.specs ? `cs-specs-${skill.id}` : undefined
        }) : null);
    }
    const value = number(`${k}:value`, entry?.value, `${title}: valor`), hf = halves();
    updates.push(() => {
      const base = baseOf();
      value.placeholder = base === null ? '—' : String(base);
      hf.set(rules.valueOf(entryOf(), base));
    });
    const remove = extra ? h('button', { type: 'button', class: 'cs-remove', 'data-remove': extra.id, 'aria-label': `Tirar ${title}`, text: '×' }) : h('span');
    return h('div', { class: `cs-skill${extra ? ' is-extra' : ''}` }, check, name, value, hf.el, remove);
  }

  function actions() {
    const rec = record();
    return h('div', { class: 'cs-section cs-actions' },
      h('div', { class: 'cs-action-row' },
        h('button', { type: 'button', class: 'sheet-save is-quiet', 'data-act': 'export', disabled: !rec, text: 'Salvar em arquivo' }),
        h('button', { type: 'button', class: 'sheet-save is-quiet', 'data-act': 'import', text: 'Abrir arquivo' })),
      rules.toPdf ? h('button', { type: 'button', class: 'sheet-save is-quiet', 'data-act': 'pdf', disabled: !rec, text: 'Salvar em PDF' }) : null,
      h('button', { type: 'button', class: 'sheet-save is-danger', 'data-act': 'delete', text: rec ? 'Apagar esta ficha' : 'Limpar a ficha nova' }),
      note('A ficha fica guardada neste aparelho, ligada ao nome do investigador. Para levar para outro aparelho, salve em arquivo e abra lá; o arquivo também pode ser mudado fora do app.'
        + (rules.toPdf ? ' O PDF é para ler fora do app e imprimir: o app não abre o PDF de volta.' : '')));
  }

  /* ------------------------------------------------------------ a ficha e os valores da mesa */
  // Mostra a ficha de um investigador (k: a chave do nome), ou uma ficha nova (k vazio).
  function show(k) {
    commit();
    key = k && saved.characters[k] && typeof saved.characters[k] === 'object' ? k : '';
    const rec = record();
    draft = rec ? null : { name: '', sheet: rules.emptySheet(), counters: {} };
    if (rec?.sheet) rec.sheet = rules.cleanSheet(rec.sheet);
    sheet = rec ? rec.sheet || rules.emptySheet() : draft.sheet;
    synced = rules.sheetCounters(sheet);
    dirty = false;
    if (rec?.sheet) follow(null);   // os valores podem ter mudado na mesa, fora da ficha
    if (key) saved.lastSheet = key;
    else side = 'front';            // uma ficha nova começa pelo nome
    if (ready && !ready.key) ready = null;   // o teste era de uma ficha nova que saiu de vista
    scrolls = {};
    openFaceBox(false);
    build();
  }

  // O campo em uso vale, mesmo que a pessoa ainda não tenha saído dele.
  function settle() {
    const active = document.activeElement;
    if (active && body.contains(active)) active.blur();
    commit();
  }

  // Vira a ficha: cada lado volta para onde tinha parado.
  function flip(to) {
    if (to === side) return;
    settle();
    scrolls[side] = card.scrollTop;
    side = to;
    build();
    card.scrollTop = scrolls[side] || 0;
  }

  // Os valores da mesa acompanham a ficha (veja followSheet, no tema); quem usa é avisado se mudaram.
  function follow(before, force = false) {
    const target = holder(), was = JSON.stringify(values()), after = rules.sheetCounters(sheet);
    target.counters = cleanCounters(ids, rules.followSheet(values(), before, after));
    synced = after;
    if (key && (force || JSON.stringify(target.counters) !== was)) onCounters(key);
  }

  // Ao terminar um campo (e ao fechar): guarda a ficha e faz os valores da mesa acompanharem. Os
  // valores não acompanham a cada letra: escrevendo CON 55, a CON 5 do meio do caminho baixaria o PV.
  // Um investigador sem ficha ganha uma na primeira mudança; a ficha nova fica guardada quando ganha
  // um nome.
  function commit() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (!sheet) return;
    const rec = record();
    if (rec && !rec.sheet) {
      if (!dirty) return;
      rec.sheet = sheet;
    }
    follow(synced);
    if (rec) save();
  }

  // Escrevendo: a ficha é guardada de tempos em tempos, sem mexer nos valores da mesa.
  function later() {
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = 0;
      const rec = record();
      if (!rec) return;
      rec.sheet ||= sheet;
      save();
    }, SAVE_WAIT);
  }

  // Uma perícia impressa na ficha: sem nada escrito nem marcado, ela não fica guardada.
  function editSkill(target, id, edit) {
    const e = { ...target.skills[id] };
    edit(e);
    if (Object.keys(e).length) target.skills[id] = e;
    else delete target.skills[id];
  }

  // Um campo da ficha (não os valores da mesa) → a ficha. false: o campo não é da ficha.
  function read(t, k) {
    const [kind, id, field] = k.split(':');
    const n = t.value === '' ? null : Number(t.value);
    const write = (target, at) => { t.value.trim() ? (target[at] = t.value.trim()) : delete target[at]; };
    const edit = e => {
      if (field === 'value') n === null ? delete e.value : (e.value = n);
      else if (field === 'check') t.checked ? (e.check = true) : delete e.check;
      else if (field === 'spec') t.value.trim() ? (e.spec = t.value.trim()) : delete e.spec;
      else if (field === 'name') e.name = t.value.trim();
    };
    if (kind === 'info') write(sheet.info, id);
    else if (kind === 'char') n === null ? delete sheet.chars[id] : (sheet.chars[id] = n);
    else if (kind === 'skill') editSkill(sheet, id, edit);
    else if (kind === 'extra') {
      const e = sheet.extra.find(x => x.id === id);
      if (!e) return false;
      const before = rules.extraName(e);
      edit(e);
      // uma perícia escrita à mão que troca de nome continua sendo a das armas que a usam
      if (field === 'name') for (const w of sheet.weapons) if (w.skill === before) w.skill = rules.extraName(e);
    } else if (kind === 'weapon') {
      const w = sheet.weapons.find(x => x.id === id);
      if (!w) return false;
      write(w, field);
    } else if (kind === 'story' || kind === 'money') write(sheet[kind], id);
    else if (kind === 'gear') sheet.gear = t.value.trim();
    else if (kind === 'occ') {
      if (id === 'formula') sheet.occupation.formula = t.value;
      else n === null ? delete sheet.occupation.points : (sheet.occupation.points = n);
    } else return false;
    dirty = true;
    return true;
  }

  // O valor atual de PV, SAN, Sorte ou PM, escrito na ficha: vale ao terminar o campo, como na folha
  // dos valores (escrevendo 12, o 1 do meio do caminho não vai para a mesa).
  function setCurrent(id, t) {
    const now = values(), made = rules.sheetCounters(sheet)[id], max = made?.max ?? now[id]?.max ?? null;
    if (max === null) return;
    if (t.value === '') {
      if (made && made.start === null) delete now[id];   // a Sorte apagada fica sem valor
      else return void (t.value = now[id] ? String(now[id].cur) : '');   // o PV, a SAN e o PM não ficam vazios
    } else {
      now[id] = { max, cur: Math.min(Number(t.value), max) };
      t.value = String(now[id].cur);
    }
    holder().counters = now;
    dirty = true;
    commit();
    if (key) onCounters(key);
    refresh();
  }

  // O nome: liga a ficha ao investigador. Uma ficha nova ganha um lugar; uma guardada muda de nome
  // (fora da mesa: na mesa, o nome é o dela e não muda).
  function rename(t) {
    const rec = record(), name = rules.cleanText(t.value, MAX_NAME);
    t.value = name || (rec ? rec.name : '');
    if (!name) return void (rec && say('O nome não pode ficar vazio.'));
    const k = characterKey(name), other = saved.characters[k];
    if (rec && k === key) {
      if (rec.name !== name) {
        rec.name = name;
        save();
        renderEnds();
      }
      return;
    }
    if (other?.sheet || (rec && k === playingKey())) {
      say(`Já existe uma ficha de ${other?.name || name} neste aparelho.`);
      t.value = rec ? rec.name : draft.name;
      return;
    }
    if (ready?.key === key) ready.key = k;   // o teste pronto continua sendo desta ficha
    if (rec) {
      delete saved.characters[key];
      rec.name = name;
      saved.characters[k] = rec;   // se a chave nova só tinha valores de mesas antigas, sem ficha, ficam os desta
      if (characterKey(saved.name) === key) saved.name = name;   // o nome que a folha de entrar na mesa sugere
      key = k;
    } else {
      const target = other && typeof other === 'object' ? other : (saved.characters[k] = {});
      target.name = name;
      target.sheet = sheet;
      if (draft.face) target.face = draft.face;   // o retrato escolhido na ficha nova vai junto
      // os valores de uma mesa em que o investigador já esteve continuam; os desta ficha completam
      target.counters = { ...cleanCounters(ids, draft.counters), ...cleanCounters(ids, target.counters) };
      key = k;
      if (draft.face) onFace?.(k);
      draft = null;
      follow(null, k === playingKey());
    }
    saved.lastSheet = key;
    save();
    renderEnds();
    showFace();
    say(`Ficha de ${name} guardada neste aparelho.`);
  }

  function addSkill(select) {
    const template = rules.EXTRAS[Number(select.value)];
    select.value = '';
    if (!template) return;
    const extra = rules.addExtra(sheet, template);
    if (!extra) return say(`São no máximo ${rules.MAX_EXTRAS} perícias a mais.`);
    added(`extra:${extra.id}:${extra.custom ? 'name' : extra.split ? 'spec' : 'value'}`);
  }

  function addWeapon() {
    const weapon = rules.addWeapon(sheet);
    if (!weapon) return say(`São no máximo ${rules.MAX_WEAPONS} armas.`);
    added(`weapon:${weapon.id}:name`);
  }

  // Uma linha nova na ficha: refaz a tela e leva para o campo a preencher.
  function added(k) {
    dirty = true;
    commit();
    build(true);
    const field = body.querySelector(`[data-k="${k}"]`);
    field?.scrollIntoView({ block: 'center' });
    field?.focus({ preventScroll: true });
  }

  function removeWeapon(id) {
    const weapon = sheet.weapons.find(w => w.id === id);
    if (!weapon || (rules.writtenWeapons(sheet).includes(weapon) && !confirm(`Tirar ${weapon.name || 'esta arma'} da ficha?`))) return;
    sheet.weapons = sheet.weapons.filter(w => w !== weapon);
    dirty = true;
    commit();
    build(true);
  }

  function removeExtra(id) {
    const extra = sheet.extra.find(e => e.id === id);
    if (!extra) return;
    if ((Number.isInteger(extra.value) || extra.spec || (extra.custom && extra.name)) && !confirm(`Tirar ${rules.extraName(extra)} da ficha?`)) return;
    sheet.extra = sheet.extra.filter(e => e !== extra);
    dirty = true;
    commit();
    build(true);
  }

  function setEra(id) {
    if (id === sheet.era) return;
    sheet.era = id;
    dirty = true;
    commit();
    build(true);
  }

  function removeSheet() {
    const rec = record();
    if (!rec) return show('');   // a ficha nova volta a ficar em branco
    const k = key, mine = k === playingKey();
    if (!confirm(`Apagar a ficha de ${rec.name}? Não dá para desfazer.${mine ? ' Os valores da mesa continuam.' : ''}`)) return;
    delete rec.sheet;
    if (ready?.key === k) ready = null;
    if (!mine && characterKey(saved.name) !== k) delete saved.characters[k];
    if (saved.lastSheet === k) delete saved.lastSheet;
    save();
    if (mine) onCounters(k);   // os máximos voltam a ser escritos à mão
    sheet = null;              // nada a guardar desta ficha
    side = 'front';
    show(mine ? k : firstKey());
    say('Ficha apagada.');
  }

  /* ------------------------------------------------------------ os testes e as armas */
  // O que se rola, com os valores de agora: o que rules.testOf diz, mais key e id (que ficha e o quê) e who, de
  // quem é. null: a ficha não tem mais isso.
  function look({ key: k, id, next }) {
    const from = k ? saved.characters[k] : draft;
    if (!from || typeof from !== 'object') return null;
    const test = rules.testOf(from.sheet || rules.emptySheet(), cleanCounters(ids, from.counters), id);
    if (test?.next && next) test.next.id = next;
    return test && { ...test, key: k, id, who: whose(k) };
  }
  // De quem é um teste. Vazio quando não há dúvida: é o investigador com que a pessoa está na mesa ou, para quem
  // não está com nenhum (fora dela, e o Guardião), a única ficha do aparelho.
  function whose(k) {
    const mine = playingKey(), others = Object.values(saved.characters).filter(c => c?.sheet).length > 1;
    return !k || k === mine || (!mine && !others) ? '' : nameOf(k);
  }

  // Um toque na ficha: ela fecha, e o teste (ou o dano) fica pronto. Sem um valor, não há o que rolar.
  const MISSING = {
    skill: name => `Escolha a perícia de ${name} na ficha para poder atacar.`,
    dice: name => `Escreva o dano de ${name} com dados, como 1d8 + DX, para poder rolar.`,
    fit: () => 'Esse dano não cabe na mesa: são até 8 dados, do d3 ao d20. Role em partes.'
  };
  function prepare(id) {
    settle();
    const test = look({ key, id });
    if (!test) return;
    if (test.value === null) return say(MISSING[test.missing]?.(test.name) ?? `Falta o valor de ${test.name}: escreva na ficha para poder rolar.`);
    ready = { key, id };
    close(true);
  }

  // Na mesa de dados, sem abrir a ficha: do ataque para o dano da mesma arma, e de volta, ou outra opção do dano.
  // Voltando ao ataque sem rolar outro, o botão ainda leva ao dano de antes. chosen: foi um toque nele, e os dados
  // trocam; senão, ele volta para a faixa com os dados que estão na mesa.
  function turn({ key: k, id: from }, id, chosen = true) {
    ready = { key: k, id, next: id.startsWith('weapon:') ? from : null };
    tell(chosen);
  }

  // Um teste foi rolado. next: para onde ele leva agora (o dano de um sucesso extremo), ou null: o de sempre.
  function rolled({ key: k, id }, next) {
    if (ready?.key !== k || ready.id !== id || (ready.next || null) === (next || null)) return;
    ready.next = next;
    tell();
  }

  // O que está pronto pode ter mudado (outro, nenhum, ou outro valor): quem o mostra fica em dia.
  function tell(chosen = false) {
    const test = ready && look(ready);
    if (!test || test.value === null) ready = null;
    onTest(ready && test, chosen);
  }

  // A caixinha da evolução da perícia de um teste (look). Devolve se ela mudou.
  function mark({ key: k, id }, on) {
    const from = k ? saved.characters[k] : draft, test = look({ key: k, id });
    if (!test || test.check === undefined || test.check === on) return false;
    from.sheet ||= k === key && sheet ? sheet : rules.emptySheet();   // um investigador que ainda não tinha ficha ganha uma
    const box = test.marks || id, [kind, at] = box.split(':'), edit = e => { on ? (e.check = true) : delete e.check; };   // marks: a perícia de uma arma
    if (kind === 'skill') editSkill(from.sheet, at, edit);
    else edit(from.sheet.extra.find(e => e.id === at));
    save();
    const shown = k === key && body.querySelector(`[data-k="${box}:check"]`);
    if (shown) shown.checked = on;
    tell();
    return true;
  }

  /* ------------------------------------------------------------ o arquivo e o PDF */
  function exportFile() {
    const rec = record();
    if (!rec) return;
    commit();
    deliver(new File([rules.toMarkdown({ name: rec.name, sheet, counters: values(), face: rec.face })], rules.fileName(rec.name), { type: 'text/markdown' }));
  }

  async function exportPdf(button) {
    const rec = record();
    if (!rec || making) return;
    commit();
    const label = button.textContent;
    making = button.disabled = true;
    button.textContent = 'Preparando o PDF…';
    try {
      await onScreen();
      const blob = await rules.toPdf({ name: rec.name, sheet, counters: values(), face: rec.face });
      await deliver(new File([blob], rules.fileName(rec.name, 'pdf'), { type: 'application/pdf' }));
    } catch (e) {
      console.error(e);
      say('Não deu para fazer o PDF. Tente de novo.');
    }
    making = button.disabled = false;
    button.textContent = label;
  }

  // Salva um arquivo: no iPhone e no iPad, pelo compartilhar do sistema ("Salvar em Arquivos",
  // "Imprimir"…); nos outros aparelhos, nos downloads.
  async function deliver(file) {
    if (APPLE_TOUCH && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        waited = false;
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
        // o compartilhar só abre logo depois de um toque: se o PDF demorou (as letras são baixadas na
        // primeira vez), pede outro, e aí ele sai na hora
        if (e.name === 'NotAllowedError' && !waited) {
          waited = true;
          return say('Pronto! Toque de novo para salvar.');
        }
      }
    }
    const url = URL.createObjectURL(file);
    const a = h('a', { href: url, download: file.name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    say(`Salvo nos downloads: ${file.name}`);
  }

  async function importFile(file) {
    let read;
    try {
      if (file.size > MAX_FILE) throw new Error('grande');
      read = rules.fromMarkdown(await file.text());
    } catch (e) {
      return say('Esse arquivo não parece uma ficha do app.');
    }
    commit();
    const k = read.name ? characterKey(read.name) : '', other = k ? saved.characters[k] : null;
    if (!k) {   // sem nome: vira uma ficha nova, que ganha um nome aqui
      sheet = null;
      show('');
      draft.sheet = sheet = read.sheet;
      draft.counters = cleanCounters(ids, read.counters);
      if (read.face) draft.face = read.face;
      synced = rules.sheetCounters(sheet);
      follow(null);
      build();
      return say('Ficha aberta do arquivo. Escreva o nome do investigador para guardá-la.');
    }
    if (other?.sheet && !confirm(`Já existe uma ficha de ${other.name} neste aparelho. Trocar pela do arquivo?`)) return;
    const target = other && typeof other === 'object' ? other : (saved.characters[k] = {});
    if (!(k === playingKey() && target.name)) target.name = read.name;   // na mesa, fica o nome da mesa
    target.sheet = read.sheet;
    target.counters = { ...cleanCounters(ids, target.counters), ...cleanCounters(ids, read.counters) };
    // o retrato do arquivo vale; um arquivo sem retrato (de antes deles, ou tirado) deixa o que já havia
    const newFace = read.face && read.face !== target.face;
    if (newFace) target.face = read.face;
    key = k;
    draft = null;
    sheet = target.sheet;
    dirty = true;
    follow(null, true);
    saved.lastSheet = k;
    save();
    side = 'front';
    scrolls = {};
    build();
    if (newFace) onFace?.(k);
    say(`Ficha de ${target.name} aberta do arquivo.`);
  }

  /* ------------------------------------------------------------ o retrato */
  // k: a chave de um investigador; '' é a ficha nova, que leva o retrato quando ganhar um nome.
  const faceOf = k => cleanFace(k ? saved.characters[k]?.face : draft?.face);
  function showFace() {
    const url = faceOf(key), small = faceButton.firstElementChild, who = record()?.name;
    small.hidden = !url;
    if (url) small.src = url;
    else small.removeAttribute('src');
    faceButton.classList.toggle('is-empty', !url);
    faceButton.setAttribute('aria-label', url ? `Retrato${who ? ` de ${who}` : ''}: ver, trocar ou tirar` : 'Pôr um retrato do investigador');
    if (url) $('charFaceBig').src = url;
    else openFaceBox(false);
  }
  function openFaceBox(open = faceBox.hidden) {
    faceBox.hidden = !open;
    faceButton.setAttribute('aria-expanded', String(open));
    if (open) {
      $('charFaceNote').textContent = 'O retrato aparece aqui, no arquivo e no PDF da ficha e, na mesa, no marcador do ' +
        'investigador nos mapas. Fica guardado neste aparelho.';
    }
  }
  function setFace(k, url) {
    const target = k ? saved.characters[k] : draft;
    if (!target || typeof target !== 'object') return;
    if (url) target.face = url;
    else delete target.face;
    if (k) save();
    if (k === key) showFace();
    if (k) onFace?.(k);
  }
  // Escolhe a imagem do retrato de um investigador (o da ficha à vista, ou o da mesa, pelo mapa). Devolve o que
  // dizer a quem escolheu, ou null se a escolha foi desistida.
  let faceWait = null;
  function pickFace(k = key) {
    faceWait?.done(null);
    return new Promise(done => {
      faceWait = { k, done };
      faceFile.click();
    });
  }
  faceFile.addEventListener('change', async () => {
    const file = faceFile.files?.[0], wait = faceWait;
    faceFile.value = '';
    faceWait = null;
    if (!wait) return;
    if (!file) return wait.done(null);
    let url;
    try {
      url = await packFace(file);
    } catch (e) {
      return wait.done('Não deu para abrir essa imagem. Tente outra, como uma foto em JPEG.');
    }
    if (wait.k && !saved.characters[wait.k] && wait.k === playingKey()) saved.characters[wait.k] = { name: playing() };
    setFace(wait.k, url);
    wait.done(wait.k ? 'Retrato guardado neste aparelho.' : 'Retrato escolhido: ele fica guardado quando a ficha ganhar um nome.');
  });
  faceFile.addEventListener('cancel', () => {
    faceWait?.done(null);
    faceWait = null;
  });
  faceButton.addEventListener('click', () => {
    unlock();
    if (faceOf(key)) openFaceBox();
    else pickFace(key).then(said => said && say(said));
  });
  $('btnFaceChange').addEventListener('click', () => pickFace(key).then(said => said && say(said)));
  $('btnFaceRemove').addEventListener('click', () => {
    const who = record()?.name;
    if (!confirm(`Tirar o retrato${who ? ` de ${who}` : ''}?`)) return;
    setFace(key, null);
    say('Retrato tirado.');
  });
  // um toque em outro lugar da ficha fecha a caixa do retrato
  card.addEventListener('click', ev => {
    if (!faceBox.hidden && !faceBox.contains(ev.target) && !faceButton.contains(ev.target)) openFaceBox(false);
  });

  /* ------------------------------------------------------------ abrir e fechar */
  // A ficha que abre: a do investigador da mesa; senão, a última vista, a do nome usado na última
  // mesa, ou a primeira guardada; sem nenhuma, uma ficha nova.
  function firstKey() {
    const ok = k => !!k && !!saved.characters[k] && typeof saved.characters[k] === 'object';
    const last = saved.lastSheet, used = characterKey(saved.name);
    if (ok(last) && saved.characters[last].sheet) return last;
    if (ok(used)) return used;
    return Object.keys(saved.characters).find(k => ok(k) && saved.characters[k].sheet) || '';
  }

  // O papel do tema, se ele tem um: pintado uma vez, na primeira vez que a ficha abre, e só depois de
  // ela já estar na tela, para um celular lento não demorar a abri-la.
  async function paint() {
    if (painted || !rules.paper) return;
    painted = true;
    await onScreen();
    for (const [name, url] of Object.entries(rules.paper())) card.style.setProperty(`--paper-${name}`, url);
  }

  function open() {
    unlock();
    const mine = playingKey();
    if (mine && saved.characters[mine]) {
      if (key !== mine || !sheet) show(mine);
      else build(true);
    } else if (!sheet || (key && !record())) {
      show(firstKey());
    } else {
      build(true);   // a ficha que estava aberta, com os valores em dia
    }
    panel.hidden = false;
    fit();
    paint();
    if (matchMedia('(pointer: fine)').matches) $('btnCloseChar').focus({ preventScroll: true });
  }

  // chosen: fechou porque um nome foi tocado.
  function close(chosen = false) {
    if (panel.hidden) return;
    settle();
    panel.hidden = true;
    for (const p of ['top', 'bottom', 'height', 'padding-bottom']) panel.style.removeProperty(p);
    tell(chosen);
  }

  // A mesa mudou (entrou, saiu ou acabou) com a ficha aberta: o "· na mesa" e o nome travado ficam
  // em dia, e o campo em uso continua em uso.
  function update() {
    tell();
    if (panel.hidden) return;
    const active = document.activeElement, k = active && body.contains(active) ? active.dataset.k : null;
    const caret = k && active.matches('textarea, input:not([type="checkbox"])') ? [active.selectionStart, active.selectionEnd] : null;
    build(true);
    const again = k ? body.querySelector(`[data-k="${CSS.escape(k)}"]`) : null;
    again?.focus({ preventScroll: true });
    if (again && caret) again.setSelectionRange(...caret);
  }

  function say(text) {
    message.textContent = text;
    message.hidden = false;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(() => { message.hidden = true; }, MESSAGE_TIME);
  }

  // A ficha ocupa só a parte da tela que se vê: com o teclado do celular aberto, ela encolhe acima
  // dele, e o campo em uso continua à vista.
  const view = window.visualViewport;
  function fit() {
    if (panel.hidden || !view) return;
    panel.style.top = `${Math.round(view.offsetTop)}px`;
    panel.style.bottom = 'auto';
    panel.style.height = `${Math.round(view.height)}px`;
    // com o teclado aberto, a margem de baixo (a do traço do iPhone) ficaria sobrando em cima dele
    panel.style.paddingBottom = view.height < document.documentElement.clientHeight - 100 ? '8px' : '';
  }
  function keepInView() {
    const a = document.activeElement;
    if (panel.hidden || !a || !body.contains(a) || !a.matches('input, select, textarea')) return;
    const from = card.firstElementChild.getBoundingClientRect().bottom, to = card.getBoundingClientRect().bottom;   // entre o alto fixo e o fim
    if (!a.matches('textarea') || a.offsetHeight < to - from) return a.scrollIntoView({ block: 'nearest' });
    // um texto mais alto que a tela: basta a linha do cursor, achada com uma cópia do texto até ele
    const copy = a.parentNode.cloneNode(false), box = a.getBoundingClientRect();
    copy.dataset.text = a.value.slice(0, a.selectionEnd);
    copy.style.cssText = `position: absolute; visibility: hidden; width: ${box.width}px`;
    a.parentNode.append(copy);
    const line = box.top + copy.offsetHeight;   // onde ela acaba
    copy.remove();
    if (line > to) card.scrollTop += line - to;
    else if (line - 40 < from) card.scrollTop += line - 40 - from;
  }
  view?.addEventListener('resize', () => { fit(); keepInView(); });
  view?.addEventListener('scroll', fit);

  /* ------------------------------------------------------------ os toques */
  body.addEventListener('input', ev => {
    const t = ev.target, k = t.dataset?.k;
    if (!k) return;
    if (t.inputMode === 'numeric') {
      const digits = t.value.replace(/\D+/g, '');
      if (digits !== t.value) t.value = digits;
    }
    if (t.matches('textarea')) t.parentNode.dataset.text = t.value;
    if (read(t, k)) {
      later();
      refresh();
    }
  });
  body.addEventListener('change', ev => {
    const t = ev.target, k = t.dataset?.k;
    if (!k) return;
    if (k === 'pick') return show(t.value);
    if (k === 'add') return addSkill(t);
    if (k === 'name') return rename(t);
    if (k.startsWith('cur:')) return setCurrent(k.slice(4), t);
    if (t.matches('textarea')) t.parentNode.dataset.text = t.value = rules.cleanLong(t.value, t.maxLength);
    else if (t.matches('.cs-text')) t.value = rules.cleanText(t.value, t.maxLength > 0 ? t.maxLength : 60);
    read(t, k);
    commit();
    refresh();
  });
  body.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    unlock();
    if (b.dataset.roll) prepare(b.dataset.roll);
    else if (b.dataset.era) setEra(b.dataset.era);
    else if (b.dataset.side) {
      scrolls = {};   // o botão do fim da frente leva ao começo do verso
      flip(b.dataset.side);
    } else if (b.dataset.remove) removeExtra(b.dataset.remove);
    else if (b.dataset.drop) removeWeapon(b.dataset.drop);
    else if (b.dataset.act === 'weapon') addWeapon();
    else if (b.dataset.act === 'export') exportFile();
    else if (b.dataset.act === 'pdf') exportPdf(b);
    else if (b.dataset.act === 'import') fileInput.click();
    else if (b.dataset.act === 'delete') removeSheet();
  });
  sides.addEventListener('click', ev => { if (ev.target.dataset.side) flip(ev.target.dataset.side); });
  // o Enter do teclado passa para o próximo campo (nos textos de várias linhas, ele quebra a linha)
  body.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter' || !ev.target.matches('input:not([type="checkbox"])')) return;
    ev.preventDefault();
    const fields = [...body.querySelectorAll('input:not([type="checkbox"]):not([readonly]):not([disabled]), textarea')].filter(f => f.offsetParent);
    const next = fields[fields.indexOf(ev.target) + 1];
    if (next) next.focus();
    else ev.target.blur();
  });
  body.addEventListener('focusin', () => setTimeout(keepInView, 350));   // depois que o teclado abriu
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (file) importFile(file);
  });
  // o app saindo da tela no meio de uma escrita: guarda o que já foi escrito
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !dirty) return;
    clearTimeout(saveTimer);
    saveTimer = 0;
    const rec = record();
    if (!rec) return;
    rec.sheet ||= sheet;
    save();
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !panel.hidden) close(); });
  $('btnSheet').addEventListener('click', open);
  $('btnCloseChar').addEventListener('click', () => close());
  closeOnBackdrop(panel, close);
  // as sugestões de especialidade (Ciência: Química, Física…)
  for (const s of rules.SKILLS) {
    if (s.specs) panel.append(h('datalist', { id: `cs-specs-${s.id}` }, s.specs.map(v => h('option', { value: v }))));
  }
  $('btnSheet').hidden = false;

  return {
    open, close, update, mark, turn, rolled, pickFace,
    // os valores da mesa mudaram fora da ficha: o teste pronto (a SAN, a Sorte) pode ter outro valor
    refreshTest: () => tell(),
    clearTest() {
      ready = null;
      tell();
    }
  };
}
