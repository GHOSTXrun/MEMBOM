'use strict';

const catalogue = [
  { id: '01', name: 'Silhouette study', type: 'Origin', file: 'silhouette.png', note: 'The source sketch sets the wide stance, raised eyes and low centre of gravity that carry through the other pieces.' },
  { id: '02', name: 'Chrome master', type: 'Artwork', file: 'scanner.webp', note: 'The studio render gives the frog a mirror finish and places it on the lime inspection bed. This is the assembled specimen shown on the cover.' },
  { id: '03', name: 'First caption', type: 'Origin', file: 'caption.txt', note: '“Hold still. This is for the archive.” The first caption gives the scanner scene a voice. The text file includes the phrase and its studio credit.' },
  { id: '04', name: 'Pixel stamp', type: 'Artwork', file: 'pixel-stamp.png', note: 'A small, two-tone interpretation keeps the frog recognizable as a stamp. The raised eyes and broad jaw survive at icon size.' },
  { id: '05', name: 'Field poster', type: 'Remix', file: 'field-poster.webp', note: 'The finished poster combines the chrome render, the archive caption and the pixel stamp into a single field sheet.' }
];
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const sourceDialog = $('#source-dialog');
function inspectPart(item) {
  $('#source-code').textContent = 'MB–001 / Part ' + item.id + ' / ' + item.type;
  $('#source-title').textContent = item.name;
  $('#source-description').textContent = item.note;
  $('#source-filename').textContent = item.file;
  const preview = new Image();
  preview.alt = item.name;
  preview.src = 'assets/' + (item.file === 'caption.txt' ? 'caption-card.png' : item.file);
  $('#source-art').replaceChildren(preview);
  const link = $('#source-download');
  link.href = 'assets/' + item.file;
  link.download = item.file;
  sourceDialog.showModal();
}
const viewport = $('#viewport');
const layerStack = $('.layer-stack');
let category = 'All';
let mode = 'assembled';
function renderParts() {
  const displayed = catalogue.filter(item => category === 'All' || category === item.type);
  const list = $('#records');
  list.replaceChildren();
  $('#count').textContent = String(displayed.length).padStart(2, '0') + (displayed.length === 1 ? ' PART' : ' PARTS');
  displayed.forEach(item => {
    const row = el('button','part-row');
    row.type = 'button';
    row.setAttribute('aria-label','Open source for ' + item.name);
    const plus = el('span','part-open','+');
    plus.setAttribute('aria-hidden','true');
    row.append(el('span','part-id','P–' + item.id),el('span','part-name',item.name),el('span','part-type',item.type),plus);
    row.addEventListener('click',() => inspectPart(item));
    list.append(row);
  });
  layerStack.replaceChildren();
  catalogue.forEach((item,i) => {
    const included = displayed.includes(item);
    const layer = el('button','layer' + (included ? ' active' : ' dim'));
    layer.type = 'button';
    layer.style.setProperty('--n',i);
    const thumbnail = item.file === 'caption.txt' ? 'caption-card.png' : item.file;
    layer.style.setProperty('--thumbnail','url("assets/' + thumbnail + '")');
    layer.disabled = !included || mode !== 'exploded';
    layer.setAttribute('aria-label','Inspect layer ' + item.id + ', ' + item.name);
    layer.addEventListener('click',() => inspectPart(item));
    const label = el('span','layer-tag' + (included ? ' active' : ''),'P–' + item.id);
    label.style.setProperty('--n',i);
    layerStack.append(layer,label);
  });
}
function setMode(value) {
  mode = value;
  const exploded = value === 'exploded';
  viewport.classList.toggle('exploded',exploded);
  layerStack.setAttribute('aria-hidden',String(!exploded));
  $('.assembled-image').setAttribute('aria-hidden',String(exploded));
  $('#view-type').textContent = exploded ? 'BOM / 05' : 'CAM / 01';
  $$('[data-view]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.view === value)));
  renderParts();
}
$$('[data-view]').forEach(button => button.addEventListener('click',() => setMode(button.dataset.view)));
$$('[data-filter]').forEach(button => button.addEventListener('click',() => {
  category = button.dataset.filter;
  $$('[data-filter]').forEach(option => option.setAttribute('aria-pressed',String(option === button)));
  if (category !== 'All') setMode('exploded');
  else renderParts();
}));
setMode('assembled');

const storageKey = 'membom.source-sheet.v1';
const sheetName = $('#sheet-name');
const feedback = $('#feedback');
function webUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
  } catch {}
  return '';
}
function restoreDraft() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && Array.isArray(data.parts)) {
      return { name: typeof data.name === 'string' ? data.name : '', parts: data.parts.filter(item => item && typeof item.part === 'string' && typeof item.credit === 'string' && ['Origin','Artwork','Remix'].includes(item.type) && webUrl(item.url)) };
    }
  } catch {}
  return { name:'', parts:[] };
}
const draft = restoreDraft();
sheetName.value = draft.name;
function persist(message) {
  try {
    localStorage.setItem(storageKey,JSON.stringify(draft));
    feedback.textContent = message || '';
  } catch {
    feedback.textContent = 'Browser storage is unavailable. Export this sheet before closing the tab.';
  }
}
function renderDraft() {
  $('#draft-count').textContent = String(draft.parts.length).padStart(2,'0') + (draft.parts.length === 1 ? ' PART' : ' PARTS');
  const list = $('#draft-parts');
  list.replaceChildren();
  draft.parts.forEach((entry,index) => {
    const row = el('li','draft-part');
    const info = el('div');
    const link = el('a','',entry.part);
    link.href = entry.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    info.append(link,el('small','',entry.type + ' / ' + entry.credit));
    const remove = el('button','','Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label','Remove ' + entry.part);
    remove.addEventListener('click',() => {
      draft.parts.splice(index,1);
      persist('Part removed.');
      renderDraft();
    });
    row.append(info,remove);
    list.append(row);
  });
  $('#export-draft').disabled = !(draft.name.trim() && draft.parts.length);
}
function setSheetName() {
  draft.name = sheetName.value;
  persist('');
  renderDraft();
}
sheetName.addEventListener('input',setSheetName);
const form = $('#part-form');
form.addEventListener('submit',event => {
  event.preventDefault();
  const data = new FormData(form);
  const part = data.get('part').trim();
  const credit = data.get('credit').trim();
  const url = webUrl(data.get('url').trim());
  if (!part || !credit || !url) {
    feedback.textContent = 'Enter a part name, a credit and a complete http or https source link.';
    return;
  }
  draft.parts.push({part,type:data.get('type'),credit,url});
  persist(draft.name.trim() ? 'Part saved.' : 'Part saved. Name your specimen to enable export.');
  form.reset();
  renderDraft();
  form.elements.part.focus();
});
$('#export-draft').addEventListener('click',() => {
  const output = { specimen:draft.name.trim(), parts:draft.parts.map((part,i) => ({ id:i+1,...part })) };
  const file = URL.createObjectURL(new Blob([JSON.stringify(output,null,2) + '\n'],{type:'application/json'}));
  const anchor = el('a');
  anchor.href = file;
  anchor.download = (draft.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'specimen') + '-source-sheet.json';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(file),1000);
  feedback.textContent = 'Source sheet exported.';
});
renderDraft();
$$('[data-workbench]').forEach(button => button.addEventListener('click',() => {
  $('#desk-dialog').showModal();
  sheetName.focus();
}));
$$('[data-close]').forEach(button => button.addEventListener('click',() => button.closest('dialog').close()));
$$('dialog').forEach(dialog => dialog.addEventListener('click',event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));

const clues = [
  'This early drawing established the frog’s wide stance and raised eyes.',
  'This piece put the finished frog on a lime inspection bed.',
  'This part gave the scanner scene a voice.',
  'This tiny two-tone version holds up at icon size.',
  'This piece combined the render, text and icon into a single sheet.'
];
const quizForm = $('#quiz-form');
const quizAnswer = $('#quiz-answer');
const quizResult = $('#quiz-result');
const quizNext = $('#quiz-next');
const quizSource = $('#quiz-source');
const quizRestart = $('#quiz-restart');
const names = [...catalogue].sort((a, b) => a.name.localeCompare(b.name));
let clueIndex = 0;
let score = 0;

function partOption(item) {
  const option = el('option', '', item.name);
  option.value = item.id;
  return option;
}

quizAnswer.replaceChildren(new Option('Choose a part', ''), ...names.map(partOption));

function showClue() {
  $('#quiz-progress').textContent = 'Clue ' + (clueIndex + 1) + ' of ' + clues.length;
  $('#quiz-clue').textContent = clues[clueIndex];
  quizForm.reset();
  quizForm.hidden = false;
  quizResult.textContent = '';
  quizNext.hidden = true;
  quizSource.hidden = true;
  quizRestart.hidden = true;
}

function reveal(guess) {
  const item = catalogue[clueIndex];
  const correct = guess === item.id;
  if (correct) score += 1;
  const prefix = guess ? (correct ? 'Correct. ' : 'Good guess. ') : '';
  quizResult.textContent = prefix + 'The answer is ' + item.name + '. ' + item.note;
  quizForm.hidden = true;
  quizSource.hidden = false;
  quizNext.hidden = false;
  quizNext.textContent = clueIndex === clues.length - 1 ? 'See score' : 'Next clue';
  quizSource.focus();
}

quizForm.addEventListener('submit', event => {
  event.preventDefault();
  reveal(quizAnswer.value);
});
$('#quiz-skip').addEventListener('click', () => reveal(''));
quizSource.addEventListener('click', () => inspectPart(catalogue[clueIndex]));
quizNext.addEventListener('click', () => {
  clueIndex += 1;
  if (clueIndex < clues.length) {
    showClue();
    quizAnswer.focus();
    return;
  }
  $('#quiz-progress').textContent = 'Case complete';
  quizResult.textContent = 'You named ' + score + ' of ' + clues.length + ' parts. Ready to swap one?';
  quizNext.hidden = true;
  quizSource.hidden = true;
  quizRestart.hidden = false;
  quizRestart.focus();
});
quizRestart.addEventListener('click', () => {
  clueIndex = 0;
  score = 0;
  showClue();
  quizAnswer.focus();
});
showClue();

const remixForm = $('#remix-form');
remixForm.elements.original.replaceChildren(new Option('Choose a part', ''), ...catalogue.map(partOption));
remixForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(remixForm);
  const original = catalogue.find(item => item.id === data.get('original'));
  const replacement = data.get('replacement').trim();
  const creator = data.get('creator').trim();
  const source = webUrl(data.get('source').trim());
  if (!original || !replacement || !creator || !source) {
    $('#remix-feedback').textContent = 'Choose a part and enter a replacement, creator and complete HTTP or HTTPS link.';
    return;
  }
  const proposal = new URL('https://github.com/GHOSTXrun/MEMBOM/issues/new');
  proposal.searchParams.set('title', 'Chrome Frog remix: ' + replacement);
  proposal.searchParams.set('body', [
    'Case: MB–001 / Chrome Frog',
    'Part to replace: ' + original.name,
    'Replacement: ' + replacement,
    'Credit: ' + creator,
    'Original source: ' + source,
    '',
    data.get('note').trim()
  ].join('\n'));
  showIssueDraft($('#remix-feedback'), proposal);
});

function showIssueDraft(status, proposal) {
  const link = el('a', '', 'Open GitHub issue draft');
  link.href = proposal.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  status.replaceChildren(link);
  link.focus();
}

const nomination = $('#nomination-form');
const nominationFeedback = $('#nomination-feedback');
nomination.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(nomination);
  const meme = data.get('meme').trim();
  const source = webUrl(data.get('source').trim());
  if (!meme || !source) {
    nominationFeedback.textContent = 'Enter a meme name and a complete HTTP or HTTPS source link.';
    return;
  }
  const issue = new URL('https://github.com/GHOSTXrun/MEMBOM/issues/new');
  issue.searchParams.set('title', 'Next case nomination: ' + meme);
  issue.searchParams.set('body', [
    'Meme: ' + meme,
    'Earliest source found: ' + source,
    '',
    data.get('context').trim()
  ].join('\n'));
  showIssueDraft(nominationFeedback, issue);
});
