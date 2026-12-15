import { THREE } from './vendor.js';
import { createStage } from './core/stage.js';
import { DiceTable } from './core/physics.js';
import { DIE_KINDS, D100 } from './core/dice-sets.js';
import { createFormulas, MAX_DICE } from './core/formula.js';
import { createDieModel } from './core/polyhedra.js';
import { THEMES, DEFAULT_THEME } from './themes/index.js';
import { APP_NAME, VERSION, PLACE } from './version.js';
import { holdRepeat, closeOnBackdrop } from './lib/util.js';
import { createRoomPanel } from './room-panel.js';

// Liga as peças: carrega o tema, monta a mesa e cuida do toque, da escolha dos dados e do resultado.

const $ = id => document.getElementById(id);
const canvas = $('scene'), hudTop = $('hudTop'), hudBottom = $('hudBottom');
const hint = $('hint'), verdict = $('verdict'), tray = $('tray');
const modesBox = $('modes'), composeBox = $('compose'), sheet = $('sheet');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// o nome do app, na aba e no canto de baixo, junto com a versão; fora do endereço oficial, o canto diz
// também onde o app está aberto e, no de teste, o número do envio (o RELEASE do sw.js), para saber se
// a versão nova já chegou
document.title = APP_NAME + (PLACE === 'teste' ? ' (teste)' : '');
$('appTitle').textContent = APP_NAME;
const showVersion = release => {
  $('version').textContent = `${APP_NAME} · v${VERSION}` + (PLACE === 'oficial' ? '' : ` · ${PLACE}${release ? ` ${release}` : ''}`);
};
showVersion();
$('version').dataset.place = PLACE;
const sw = navigator.serviceWorker;
if (PLACE !== 'oficial' && sw) {
  const ask = () => sw.controller.postMessage('release');
  sw.addEventListener('message', ev => { if (ev.data?.release) showVersion(ev.data.release); });
  sw.startMessages();
  if (sw.controller) ask();
  else sw.addEventListener('controllerchange', ask, { once: true });   // primeira visita: a cópia assume depois
}

// o endereço de teste guarda as suas escolhas à parte, sem mexer nas do app oficial
const PREFS_KEY = PLACE === 'teste' ? 'arkham-dice-prefs-teste' : 'arkham-dice-prefs';
const MAX_FAVORITES = 12;
// roll: o que estava na mesa ('d100' ou uma fórmula, como '2d6+6'); favorites: as fórmulas salvas
const prefs = { sfx: true, amb: true, die: 'd100', roll: null, favorites: [] };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); } catch (e) {}
if (!Array.isArray(prefs.favorites)) prefs.favorites = [];
const savePrefs = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} };
const buzz = pattern => { try { if (pattern && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} };

// O CSS do tema entra no fim da página, depois do app.css, para que as cores e fontes dele valham.
function loadStylesheet(href) {
  return new Promise(resolve => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = link.onerror = resolve;
    document.body.appendChild(link);
  });
}

/* ---------------------------------------------------------------- tema */
const theme = (await THEMES[DEFAULT_THEME]()).default;
hint.textContent = theme.texts.loading;
await Promise.race([loadStylesheet(theme.css), wait(3000)]);
await Promise.race([Promise.all(theme.fonts.map(f => document.fonts.load(f).catch(() => {}))), wait(2500)]);

/* ---------------------------------------------------------------- palco, cenário, som e física */
const stage = createStage(canvas, theme.view);
if (!stage) {
  document.documentElement.dataset.open = '';   // não falta nenhum arquivo: recarregar não adianta (index.html)
  document.body.insertAdjacentHTML('beforeend',
    '<div class="fatal">Este navegador não conseguiu abrir o 3D (WebGL).<br>Tente atualizar o navegador ou usar o Chrome ou o Safari.</div>');
  throw new Error('WebGL indisponível');
}
const look = theme.createScene({ stage });
const audio = theme.createAudio({ prefs });
const formulas = createFormulas(theme.kinds);   // os dados comuns e os do tema (no Arkham, o d3)
const table = new DiceTable();
table.onImpact = (strength, kind, pan) => audio.hit(strength, kind, pan);
table.onSettled = () => showResult(current.dice.map(d => table.read(d.die)));
const dim = (d, amount) => theme.dimDie?.(d.mesh.material, amount);

/* ---------------------------------------------------------------- dados */
// Cada tipo de dado (forma, números e pintura) é montado uma vez. Cada dado na mesa tem a sua
// própria malha e o seu material, para poder ficar apagado sozinho quando for descartado.
const molds = new Map();
function placeDie(spec) {
  if (!molds.has(spec.key)) {
    const model = createDieModel(spec.shape, spec.values, spec.label);
    const material = theme.dieMaterial({ layout: model.layout, setId: spec.setId, role: spec.role, maxAniso: stage.maxAniso });
    molds.set(spec.key, { model, material, spare: [] });
  }
  const mold = molds.get(spec.key);
  let mesh = mold.spare.pop();
  if (!mesh) {
    mesh = new THREE.Mesh(mold.model.geometry, mold.material.clone());
    mesh.castShadow = mesh.receiveShadow = true;
  }
  stage.scene.add(mesh);
  return { spec, mold, mesh, die: table.addDie(mold.model), dim: 0, dropped: false };
}

// Guarda a malha de um dado que saiu da mesa, para usar de novo depois.
function putAway(d) {
  stage.scene.remove(d.mesh);
  dim(d, 0);
  d.mold.spare.push(d.mesh);
}

// current.set: o que vai para a mesa (o d100 ou uma fórmula). formula: a fórmula dos dados comuns.
// building: o modo montagem, em que cada toque num dado soma mais um (até limpar no ×). Fora dele,
// no modo dado único, um toque troca de dado.
let state = 'loading', current = { set: null, dice: [] }, verdictTimer = 0, leaving = [];
let formula = formulas.single('d20'), building = false, lastKind = 'd20', swap = null;
// test: o teste, ou o dano de uma arma, escolhido na ficha, pronto para rolar (veja showTest); testing: o da
// jogada em andamento
let test = null, testing = null;
const lone = f => formulas.count(f) === 1 && !f.fixed;

// Troca o que vai para a mesa. Os dados que continuam ficam onde estão; os que saem afundam e os
// que entram caem num lugar livre.
function chooseSet(set, { instant = false } = {}) {
  if (current.set?.id !== set.id) buildModes(set);
  current.set = set;
  refreshUI();
  prefs.roll = set.id;
  prefs.die = set === D100 ? 'd100' : formula.groups[0].kind;   // o que a versão 1.0 entende, se for preciso voltar a ela
  savePrefs();
  toIdle({ instant });
}

// Outra fórmula na mesa. O que a ficha tinha deixado pronto sai, a não ser o dano de uma arma que só ganhou mais
// um dado ou mais um número (keep).
function setFormula(f, { keep = false, instant = false } = {}) {
  if (!keep || !test?.formula) dropTest();
  formula = f;
  chooseSet(formulas.toSet(f), { instant });
}

// Uma fórmula pronta: um atalho, uma das salvas ou o dano de uma arma. 3d6 e 2d6+6 já vêm montados; 1d3 ou 1d4
// são um dado só, como tocar na bandeja.
function putFormula(text, options) {
  const f = formulas.parse(text);
  if (!f) return;
  building = !lone(f);
  swap = null;
  lastKind = f.groups[f.groups.length - 1].kind;
  setFormula(f, options);
}

// Toque num dado da bandeja.
// Modo dado único: um toque troca de dado; tocar no dado que já está na mesa soma mais um; um toque
// duplo num dado diferente soma os dois. A troca acontece já no primeiro toque, sem esperar para ver
// se vem outro: se o segundo vier logo, o dado de antes volta e os dois ficam somados.
// Modo montagem (a partir da primeira soma): todo toque soma, até limpar no ×.
const DOUBLE_TAP = 350;   // ms entre os toques do toque duplo; no mouse, vale também o clique duplo do sistema
function tapKind(kind, ev) {
  audio.unlock();
  const last = swap, now = performance.now();
  swap = null;
  lastKind = kind;
  if (last?.kind === kind && (ev?.detail > 1 || now - last.at < DOUBLE_TAP)) {
    building = true;   // o d100 não entra na soma: depois dele, a montagem começa só com este dado
    const sum = last.before && formulas.add(last.before, kind);
    setFormula(sum || formula, { keep: true });
    if (sum && last.damage) roomPanel.sheet.turn(last.damage, last.damage.id, false);   // o dano, que o primeiro toque tinha tirado, volta com mais um dado
    return;
  }
  if (building || (current.set !== D100 && formulas.has(formula, kind))) {
    const next = formulas.add(formula, kind);
    if (!next) return flashHint(`No máximo ${MAX_DICE} dados na mesa`);
    building = true;
    return setFormula(next, { keep: true });
  }
  swap = { kind, at: now, before: current.set === D100 ? null : formula, damage: test?.formula ? test : null };
  setFormula(formulas.single(kind));
}

// O d100 nunca entra na soma: tocar nele troca para o d100 e sai do modo montagem (e deixa o teste da
// ficha, se havia um: é o d100 puro).
function pickD100() {
  audio.unlock();
  dropTest();
  toD100();
}
function toD100() {
  building = false;
  swap = null;
  if (current.set !== D100) chooseSet(D100);
}

function syncMeshes(interpolated) {
  for (const { die, mesh } of current.dice) {
    mesh.position.copy(interpolated ? die.body.interpolatedPosition : die.body.position);
    mesh.quaternion.copy(interpolated ? die.body.interpolatedQuaternion : die.body.quaternion);
    mesh.scale.setScalar(table.feel.size);   // o desenho tem o tamanho do dado da física
  }
}

// Bandeja (dados escolhidos e quantos), subtítulo e a faixa acima da bandeja: as opções do d100
// ou a fórmula montada.
function refreshUI() {
  const { set } = current, isD100 = set === D100, hasModes = !!theme.modes?.[set.id];
  for (const b of tray.children) {
    const id = b.dataset.set;
    const n = isD100 ? Number(id === 'd100') : formula.groups.find(g => g.kind === id)?.count || 0;
    b.setAttribute('aria-pressed', String(n > 0));
    b.lastChild.textContent = n > 1 ? n : '';
  }
  modesBox.classList.toggle('is-off', !hasModes);
  composeBox.classList.toggle('is-off', isD100 || hasModes);
  // no modo montagem a fórmula acende e avisa que o próximo dado tocado soma
  composeBox.classList.toggle('is-building', building);
  $('formulaCaption').textContent = building ? 'somando' : 'fórmula';
  $('btnClear').disabled = !building;
  if (isD100) return;
  const text = $('formulaText');
  text.textContent = set.name;
  text.dataset.size = set.name.length > 17 ? 's' : set.name.length > 11 ? 'm' : '';
}

let hintTimer = 0;
function flashHint(text) {
  hint.textContent = text;
  hint.hidden = false;
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { if (state === 'idle') hint.textContent = theme.texts.hint; }, 2200);
}

/* ---------------------------------------------------------------- a fórmula: número fixo, limpar, atalhos */
function stepFixed(delta) {
  if (current.set === D100) return;
  const next = formulas.withFixed(formula, formula.fixed + delta);
  if (next.fixed === formula.fixed) return;
  building = true;
  swap = null;
  setFormula(next, { keep: true });
}

// Limpar: sai do modo montagem e volta a um dado só (o último tocado).
function clearFormula() {
  audio.unlock();
  building = false;
  swap = null;
  setFormula(formulas.single(lastKind));
}

// Um atalho, ou uma fórmula salva.
function useFormula(text) {
  closeSheet();
  putFormula(text);
}

function openSheet() {
  audio.unlock();
  renderSheet();
  sheet.hidden = false;
  $('btnCloseSheet').focus();
}
function closeSheet() { sheet.hidden = true; }

// Atalhos do tema e as fórmulas salvas no aparelho.
function renderSheet() {
  const chip = (text, note) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shortcut';
    const name = document.createElement('b');
    name.textContent = formulas.text(formulas.parse(text));
    b.append(name);
    if (note) b.append(Object.assign(document.createElement('small'), { textContent: note }));
    b.addEventListener('click', () => useFormula(text));
    return b;
  };
  const shortcuts = (theme.shortcuts || []).filter(s => formulas.parse(s.formula));
  $('presets').replaceChildren(...shortcuts.map(s => chip(s.formula, s.note)));
  $('presetsTitle').hidden = !shortcuts.length;

  const saved = prefs.favorites.filter(t => formulas.parse(t));
  $('favorites').replaceChildren(...saved.map(t => {
    const wrap = document.createElement('div');
    wrap.className = 'favorite';
    const forget = document.createElement('button');
    forget.type = 'button';
    forget.className = 'forget';
    forget.textContent = '×';
    forget.setAttribute('aria-label', `Apagar ${formulas.text(formulas.parse(t))}`);
    forget.addEventListener('click', () => {
      prefs.favorites = prefs.favorites.filter(x => x !== t);
      savePrefs();
      renderSheet();
    });
    wrap.append(chip(t), forget);
    return wrap;
  }));
  $('favoritesEmpty').hidden = saved.length > 0;

  const id = formulas.text(formula, ''), name = formulas.text(formula), save = $('btnSave');
  const isSaved = prefs.favorites.includes(id), full = prefs.favorites.length >= MAX_FAVORITES;
  save.textContent = isSaved ? `★ ${name} já está salva` : full ? 'Apague uma fórmula para salvar outra' : `☆ Salvar ${name}`;
  save.disabled = isSaved || full;
}

$('btnSave').addEventListener('click', () => {
  prefs.favorites = [formulas.text(formula, ''), ...prefs.favorites].slice(0, MAX_FAVORITES);
  savePrefs();
  renderSheet();
});
$('btnShortcuts').addEventListener('click', openSheet);
$('btnCloseSheet').addEventListener('click', closeSheet);
closeOnBackdrop(sheet, closeSheet);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !sheet.hidden) closeSheet(); });
$('btnClear').addEventListener('click', clearFormula);
holdRepeat($('btnMinus'), () => stepFixed(-1), () => audio.unlock());
holdRepeat($('btnPlus'), () => stepFixed(1), () => audio.unlock());

/* ---------------------------------------------------------------- bônus, penalidade e afins */
// O tema pode oferecer jeitos especiais de rolar (no Arkham, os dados de bônus e de penalidade do
// d100). Cada opção diz quantos dados a mais vão para a mesa e como contar o resultado; a opção
// sem dados a mais é a normal. Depois de cada lançamento, volta para a normal.
const PLAIN = { id: 'normal' };
const themeModes = Object.values(theme.modes || {});
let options = null, mode = PLAIN, rolled = PLAIN, sharing = null;
const normalMode = () => options?.find(o => !o.extra) || PLAIN;
modesBox.hidden = !themeModes.length;

function buildModes(set) {
  const list = theme.modes?.[set?.id];
  options = list?.options || null;
  mode = normalMode();
  // sem opções, a faixa fica invisível mas no mesmo lugar: a mesa não muda de tamanho
  const shown = list || (!modesBox.childElementCount && themeModes[0]);
  if (shown) {
    modesBox.replaceChildren();
    modesBox.setAttribute('aria-label', shown.title);
    let group = null;
    for (const option of shown.options) {
      if (!group || group.dataset.name !== (option.group || '')) {
        group = document.createElement('div');
        group.className = 'mode-group' + (option.tone ? ` tone-${option.tone}` : '');
        group.dataset.name = option.group || '';
        const caption = document.createElement('span');
        caption.className = 'mode-caption';
        caption.textContent = option.group || '';
        const row = document.createElement('div');
        row.className = 'mode-buttons';
        group.append(caption, row);
        modesBox.appendChild(group);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mode-chip';
      b.textContent = option.chip;
      b.dataset.mode = option.id;
      b.setAttribute('aria-label', option.name || option.chip);
      b.addEventListener('click', () => chooseMode(option));
      group.lastChild.appendChild(b);
    }
  }
  syncModes();
}

function syncModes() {
  for (const b of modesBox.querySelectorAll('.mode-chip')) b.setAttribute('aria-pressed', String(b.dataset.mode === mode.id));
}

function chooseMode(option) {
  audio.unlock();
  mode = option;
  syncModes();
  if (state === 'result') toIdle();
  else if (state === 'idle') arrange();
}

// Deixa na mesa os dados que a próxima jogada vai usar: os do conjunto mais os que a opção pede.
// Dado descartado na jogada anterior é o primeiro a sair; um que acabou de sair (o toque duplo
// desfaz a troca) volta para onde estava; os que faltam caem num lugar livre.
function arrange({ instant = false } = {}) {
  const { set } = current, extra = mode.extra;
  const wanted = [...set.dice];
  const copy = extra && set.dice.find(s => s.role === extra.role);
  if (copy) for (let i = 0; i < extra.count; i++) wanted.push(copy);
  const free = [...current.dice].sort((a, b) => a.dropped - b.dropped);
  const fresh = [];
  current.dice = wanted.map(spec => {
    const i = free.findIndex(d => d.spec === spec);
    if (i >= 0) return free.splice(i, 1)[0];
    const back = leaving.findIndex(d => d.spec === spec);
    if (back >= 0) return comeBack(leaving.splice(back, 1)[0]);
    const d = placeDie(spec);
    fresh.push(d.die);
    return d;
  });
  free.forEach(vanish);
  for (const d of current.dice) d.dropped = false;
  if (instant) table.settleNow();
  else if (fresh.length) table.drop(fresh, leaving.map(d => d.die));   // longe dos que saem, que ainda podem voltar
  if (instant || fresh.length) syncMeshes(false);
}

// O dado que sai da mesa afunda na madeira e some.
function vanish(d) {
  table.removeDie(d.die);
  d.sink = 0;
  d.top = d.mesh.position.y;
  leaving.push(d);
}

// O dado que estava afundando volta ao mesmo lugar, sobe de novo e acende.
function comeBack(d) {
  table.restoreDie(d.die);
  d.dim = Math.max(d.dim, Math.min(1, d.sink * 1.6));
  return d;
}

// A cada quadro: o dado descartado escurece aos poucos, o que está saindo afunda e o que voltou sobe.
function fade(dt) {
  for (const d of current.dice) {
    if (d.sink > 0) {
      d.sink = Math.max(0, d.sink - dt / .25);
      d.mesh.position.y -= d.sink ** 2 * d.die.radius * 2.4;
    }
    const target = d.dropped ? 1 : 0;
    if (d.dim === target) continue;
    d.dim = Math.abs(target - d.dim) < .02 ? target : d.dim + (target - d.dim) * Math.min(1, dt * 6);
    dim(d, d.dim);
  }
  leaving = leaving.filter(d => {
    d.sink = Math.min(1, d.sink + dt / .7);
    d.mesh.position.y = d.top - d.sink ** 2 * d.die.radius * 2.4;
    dim(d, Math.max(d.dim, Math.min(1, d.sink * 1.6)));
    if (d.sink < 1) return true;
    putAway(d);
    return false;
  });
}

/* ---------------------------------------------------------------- testes e armas da ficha */
// Um toque num nome da ficha (uma perícia, uma característica, a SAN, a Sorte, o ataque de uma arma) fecha a
// ficha e deixa o teste pronto: o d100 na mesa e uma faixa com o nome, o valor e os números de cada nível. Bônus,
// penalidade, rótulo e quem vê são escolhidos como sempre. O teste continua pronto depois de rolar (para forçar,
// ou atacar de novo), até limpar no × ou escolher outros dados.
// O dano de uma arma ({ part, formula, choices, rest }) é parecido: os dados dele vão para a mesa, e a faixa
// mostra as opções, se há mais de uma. Mais um dado ou mais um número na bandeja somam ao dano; outros dados o
// deixam. next ({ id, name }) é o botão que leva do ataque ao dano da mesma arma, e de volta.
// Quem sabe os valores é a ficha: ela chama showTest sempre que eles podem ter mudado (character-sheet.js).
// next: o que está pronto, ou null; chosen: acabou de ser tocado.
function showTest(next, chosen) {
  const strip = $('ready'), was = strip.offsetHeight, before = test;
  test = next;
  strip.hidden = !test;
  if (test) {
    strip.classList.toggle('is-weapon', !!(test.next || test.part));
    strip.classList.toggle('is-damage', !!test.formula);
    $('readyName').replaceChildren(`${titleOf(test)} `, test.part ? `· ${test.part}` : make('b', test.value));
    $('readyLevels').replaceChildren(...(test.formula ? damageOptions(test)
      : theme.tests.levels(test).map(l => make('span', `${l.name} `, make('b', l.value)))));
    $('btnReadyMark').hidden = test.check === undefined;
    $('btnReadyMark').setAttribute('aria-pressed', String(!!test.check));
    $('btnReadyTurn').hidden = !test.next;
    $('btnReadyTurn').textContent = test.next?.name || '';
  }
  if (!test?.check) $('vMark').hidden = true;   // desmarcada logo depois do resultado
  if (strip.offsetHeight !== was) relayout();
  // o dano que está na mesa mudou na ficha (outros dados, ou outro Dano Extra): os dados acompanham
  const changed = !!test?.formula && before?.key === test.key && before.id === test.id && before.formula !== test.formula
    && current.set.name === before.formula;
  if (!chosen && !changed) return;
  if (test.formula) putFormula(test.formula, { keep: true });
  else toD100();
  if (state === 'result') toIdle();   // o próximo toque na mesa já lança
}
// As opções do dano, uma acesa, e o que o app deixou fora da conta.
const leftOut = t => (t.rest ? `fora da conta: ${t.rest}` : '');
function damageOptions(t) {
  return [...t.choices.map(c => {
    const b = make('button', ...(c.name ? [`${c.name} `] : []), make('b', c.formula));
    b.type = 'button';
    b.className = 'ready-choice';
    b.dataset.roll = c.id;
    b.setAttribute('aria-pressed', String(c.on));
    return b;
  }), ...(t.rest ? [make('span', leftOut(t))] : [])];
}
const titleOf = t => (t.who ? `${t.who}: ${t.name}` : t.name);
function make(tag, ...content) {
  const e = document.createElement(tag);
  e.append(...content);
  return e;
}
function dropTest() {
  if (test) roomPanel.sheet.clearTest();
}
$('btnReadyClear').addEventListener('click', () => {
  audio.unlock();
  dropTest();
  if (state === 'result') toIdle();
});
$('btnReadyMark').addEventListener('click', () => {
  audio.unlock();
  roomPanel.sheet.mark(test, !test.check);
});
// Do ataque para o dano, de volta, ou outra opção do dano. Com os dados rolando, não: o lance se perderia.
function turnTo(id) {
  audio.unlock();
  if (test && id && state !== 'rolling') roomPanel.sheet.turn(test, id);
}
$('btnReadyTurn').addEventListener('click', () => turnTo(test?.next?.id));
$('readyLevels').addEventListener('click', ev => turnTo(ev.target.closest('button')?.dataset.roll));
const busy = on => $('ready').classList.toggle('is-busy', on);   // os dados rolando: esses botões esperam

/* ---------------------------------------------------------------- resultado */
// how: a opção com que os dados foram lançados (normal, bônus…), que decide como contar.
// table: na mesa compartilhada, o rótulo e quem vê esta jogada (roomPanel.take); fora dela, null.
// tried: o teste, ou o dano de uma arma, que estava pronto na hora de lançar, ou null.
function showResult(values, how = rolled, table = sharing, tried = testing) {
  const { set } = current, tested = !!tried && !tried.formula;
  const result = how.combine ? how.combine(values, set) : set.combine(values);
  // com um teste, o nível de sucesso; sem, só o crítico e o desastre do tema
  const crit = theme.critical(set.id, result), level = tested ? theme.tests.outcome(result.total, tried, how) : crit;
  const omen = level && (level.kind === 'critical' || level.kind === 'fumble') ? level.kind : null;
  $('vNum').textContent = result.text;
  showParts(result.pieces, result.detail || set.name);
  const note = $('vNote'), noteText = result.note || (how.extra ? how.name : '');
  note.textContent = noteText;
  note.className = 'verdict-note' + (how.tone ? ` tone-${how.tone}` : '');
  note.hidden = !noteText;
  // os lembretes: reminder vai também para a mesa compartilhada; aside, o dano de um ataque extremo, quase sempre
  const reminder = (tried && !tested ? leftOut(tried) : level?.hint) || '', aside = level?.aside || '';
  $('vHint').textContent = [reminder, aside].filter(Boolean).join('\n');
  $('vHint').hidden = !reminder && !aside;
  // a perícia usada com sucesso ganha a marca da evolução na ficha (o aviso, só se ainda não tinha)
  $('vMark').hidden = !(level?.earns && roomPanel.sheet.mark(tried, true));
  if (tested) roomPanel.sheet.rolled(tried, level.next);   // o botão "Dano" passa a levar ao dano deste ataque
  // o teste e o valor, o rótulo e, quando nem todos veem, a marca ("Encontrar · 60 · secreta")
  const tag = [tried && `${titleOf(tried)} · ${tried.part || tried.value}`, table?.label, table?.veil].filter(Boolean).join(' · ');
  $('vTag').textContent = tag;
  $('vTag').hidden = !tag;
  $('vTag').classList.toggle('is-veiled', !!table?.veil);
  $('vLabel').textContent = level ? level.label : '';
  verdict.className = 'verdict' + (level ? ` is-${level.kind}` : '');
  for (const i of result.discard || []) if (current.dice[i]) current.dice[i].dropped = true;
  verdict.hidden = false;
  placeVerdict();
  void verdict.offsetWidth;
  verdict.classList.add('show');
  look.setMood(omen);
  if (omen) audio.omen(omen);
  buzz(omen ? theme.haptics[omen] : theme.haptics.settle);
  clearTimeout(verdictTimer);
  verdictTimer = setTimeout(toIdle, aside ? 6000 : omen ? 4200 : tried ? 3800 : 3000);
  state = 'result';
  busy(false);
  // dentro de uma mesa compartilhada, a rolagem vai para a mesa: num teste, com o nível (o crítico e o
  // desastre do 01 e do 100 cada aparelho já sabe), e nunca com o valor da perícia
  if (table) roomPanel.share(table, {
    set: set.id, total: result.total, text: result.text, detail: result.detail || set.name, pieces: result.pieces,
    note: [tested && !crit ? level.label : '', reminder, table.discreet ? '' : aside, how.extra ? how.name : '']
      .filter(Boolean).join(' · ').replace(/\n/g, ' · ')
  }, tried);
}

// O resultado vai para a altura da tela em que cobre menos os dados, entre o cabeçalho e a bandeja.
function placeVerdict() {
  verdict.style.top = '0px';
  const h = verdict.offsetHeight, w = Math.max(...[...verdict.children].map(el => el.offsetWidth)) + 32;
  const x0 = (canvas.clientWidth - w) / 2, x1 = x0 + w;   // a mesa de dados (no PC, o painel da mesa fica ao lado)
  const boxes = current.dice.map(d => stage.screenBox(new THREE.Vector3().copy(d.die.body.position), d.die.radius + .15));
  const cover = y => boxes.reduce((sum, [a, b, c, e]) =>
    sum + Math.max(0, Math.min(c, x1) - Math.max(a, x0)) * Math.max(0, Math.min(e, y + h) - Math.max(b, y)), 0);
  const top = hudTop.getBoundingClientRect().bottom + 6, bottom = hudBottom.getBoundingClientRect().top - h;
  let best = top, least = Infinity;
  for (let y = top; y <= bottom; y += 6) {
    const score = cover(y) + Math.abs(y - innerHeight * .17) / 100;   // sem diferença, prefere o alto da tela
    if (score < least) { least = score; best = y; }
  }
  verdict.style.top = `${best}px`;
}

// Os números que formam o resultado; os descartados aparecem riscados.
function showParts(pieces, text) {
  const parts = $('vParts');
  if (!pieces) { parts.textContent = text; return; }
  parts.replaceChildren(...pieces.map(p => {
    const el = document.createElement(p.dropped ? 's' : 'span');
    el.textContent = p.text;
    return el;
  }));
}

function toIdle({ instant = false } = {}) {
  clearTimeout(verdictTimer);
  verdict.hidden = true;
  verdict.classList.remove('show');
  look.setMood(null);
  hint.textContent = theme.texts.hint;
  hint.hidden = false;
  state = 'idle';
  busy(false);
  arrange({ instant });
}

/* ---------------------------------------------------------------- toques e botões */
canvas.addEventListener('pointerdown', ev => {
  audio.unlock();
  if (state === 'idle') {
    table.throw(stage.tablePoint(ev.clientX, ev.clientY));
    hint.hidden = true;
    buzz(theme.haptics.throw);
    state = 'rolling';
    busy(true);
    // a jogada leva a opção escolhida, e a escolha volta para a normal (ninguém esquece o bônus ligado);
    // na mesa compartilhada, o rótulo e quem vê também vão com ela e voltam ao padrão
    rolled = mode;
    mode = normalMode();
    syncModes();
    sharing = roomPanel.take();
    testing = test;   // o teste da ficha, com o valor de agora; ele continua pronto para a próxima
    swap = null;   // a fórmula montada continua (para rolar o mesmo dano de novo), até limpar no ×
  } else if (state === 'result') {
    toIdle();
  }
});

for (const id of [...Object.keys(DIE_KINDS), D100.id]) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'die-chip';
  b.dataset.set = id;
  b.setAttribute('aria-pressed', 'false');
  b.append(id === D100.id ? D100.name : DIE_KINDS[id].name, Object.assign(document.createElement('span'), { className: 'count' }));
  b.addEventListener('click', ev => (id === D100.id ? pickD100() : tapKind(id, ev)));
  tray.appendChild(b);
}

function bindToggle(button, key, label, apply) {
  button.textContent = label;
  const sync = () => button.setAttribute('aria-pressed', String(prefs[key]));
  sync();
  button.addEventListener('click', () => {
    audio.unlock();
    prefs[key] = !prefs[key];
    savePrefs();
    sync();
    apply(prefs[key]);
  });
}
bindToggle($('btnSfx'), 'sfx', theme.texts.sound, on => audio.setSfx(on));
bindToggle($('btnAmb'), 'amb', theme.texts.ambient, on => audio.setAmbient(on));

/* ---------------------------------------------------------------- mesa compartilhada */
// O botão "Mesa", o painel dela e as rolagens de todos (room-panel.js). Fora de uma mesa nada disso
// usa a internet: rolar sozinho continua igual, mesmo sem conexão.
const roomPanel = createRoomPanel({
  place: PLACE, texts: theme.texts, unlock: () => audio.unlock(), notify: flashHint, relayout,
  critical: theme.critical, levelIn: theme.tests?.read, counters: theme.counters, alerts: theme.alerts, sheet: theme.sheet, onTest: showTest,
  busy: occupied,
  nameOf: id => { const f = formulas.parse(id); return f ? formulas.text(f) : id; }   // '2d6+6' → '2d6 + 6'; o d100 fica como está
});

// Ocupado: no meio de um lance (ou com o resultado à vista) ou com uma folha aberta (a ficha, os atalhos…).
// Uma pista que o Guardião mostra agora não abre sozinha por cima: fica um aviso no alto da tela.
function occupied() {
  return state !== 'idle' || [...document.querySelectorAll('.sheet')]
    .some(s => !s.hidden && !s.classList.contains('is-docked') && !s.matches('.room-panel, .clues-sheet, .clue-view'));
}

/* ---------------------------------------------------------------- tela e animação */
function relayout() {
  const rolling = hint.hidden;
  hint.hidden = false;   // o aviso sai enquanto os dados rolam, mas o lugar dele continua fora da mesa
  const arena = stage.fit({
    topPx: hudTop.getBoundingClientRect().bottom,
    bottomPx: window.innerHeight - hudBottom.getBoundingClientRect().top
  });
  hint.hidden = rolling;
  table.setArena(arena);
  look.layout(arena);
}

// Desenhar a mesa é o que mais pesa no app, e a rolagem de uma folha usa a mesma placa de vídeo: com a
// mesa desenhada em todo quadro por baixo, a ficha rolava aos trancos no celular. Por isso, com uma
// folha por cima, a mesa é desenhada menos vezes. rest() diz quantos milissegundos esperar entre um
// desenho e o seguinte.
const sheets = [...document.querySelectorAll('.sheet')], charSheet = $('charSheet'), clueView = $('clueView');
const narrow = matchMedia('(max-width: 860px)');   // a ficha vai de um lado ao outro da tela
let scrolled = 0;   // quando uma folha rolou pela última vez
document.addEventListener('scroll', () => { scrolled = performance.now(); }, true);
function rest() {
  const over = sheets.filter(s => !s.hidden && !s.classList.contains('is-docked'));   // no PC, o painel da mesa fica ao lado
  if (!over.length) return 0;
  if (narrow.matches && over.includes(charSheet)) return Infinity;   // a ficha cobre a mesa: nada, até ela fechar
  if (over.includes(clueView)) return Infinity;                         // uma pista aberta também (no PC, só a mesa)
  if (table.roll) return 0;   // dados rolando na parte à vista
  // devagar (12 vezes por segundo), para as velas continuarem vivas; enquanto a folha rola, nada
  return performance.now() - scrolled < 250 ? Infinity : 80;
}

const clock = new THREE.Clock();
let time = 0;   // o tempo do cenário: para junto com a mesa, e as velas e a névoa seguem de onde estavam
function tick(dt) {
  time += dt;
  table.step(dt);
  syncMeshes(true);
  fade(dt);
  look.update(dt, time);
}
// Sem desenhar, um lance em andamento segue até o fim, e o resultado sai na hora certa. Com os dados
// parados, a mesa toda dorme: o laço só confere, dez vezes por segundo, se já é hora de acordar.
function frame() {
  const dt = Math.min(clock.getDelta(), 1 / 20), wait = rest();
  const asleep = wait === Infinity && !table.roll && !leaving.length;
  if (!asleep) tick(dt);
  stage.render(wait);
  if (asleep) setTimeout(frame, 100);
  else requestAnimationFrame(frame);
}

// Abre com o que estava na mesa da última vez (o d100 não é fórmula: parse devolve null). Uma
// fórmula montada volta no modo montagem; um dado só, no modo dado único.
buildModes(D100);   // a faixa de opções já ocupa o seu lugar ao medir a tela
relayout();
const saved = formulas.parse(prefs.roll ?? prefs.die);
if (saved) {
  lastKind = saved.groups[saved.groups.length - 1].kind;
  building = !lone(saved);
  setFormula(saved, { instant: true });
} else {
  chooseSet(D100, { instant: true });
}
window.addEventListener('resize', relayout);
document.fonts.ready.then(relayout);
requestAnimationFrame(frame);
// (a cópia do app no aparelho, o sw.js, é registrada pela própria página: veja o index.html, que também
// confere esta marca: na primeira visita, se o app não terminar de abrir, ele abre de novo, da cópia)
document.documentElement.dataset.open = '';

// Atalho só para testes no computador (localhost): permite simular resultados e opções.
if (location.hostname === 'localhost') {
  window.__dados = {
    showResult, chooseSet, setFormula, putFormula, tapKind, pickD100, chooseMode, stepFixed, clearFormula, useFormula,
    formulas, tick, table, stage, theme, THREE, D100, roomPanel, showTest,
    get current() { return current; }, get state() { return state; }, get mode() { return mode; }, get test() { return test; },
    get formula() { return formula; }, get building() { return building; }, get leaving() { return leaving; }
  };
}
