import { sampleRecords, saveRecord, filterRecords, summarize, loadRecords, STORAGE_KEY } from './records.js';

const $ = id => document.getElementById(id);
const form = $('record-form');
const dialog = $('record-dialog');
const preview = $('preview-dialog');
let records;
let editingId = null;
let storageAvailable = true;

try { records = loadRecords(window.localStorage); }
catch (error) {
  records = sampleRecords();
  storageAvailable = false;
  $('storage-status').textContent = error.message || 'Local storage unavailable.';
}

function persist(next) {
  records = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    storageAvailable = true;
    $('storage-status').textContent = 'Saved to this browser';
  } catch {
    storageAvailable = false;
    $('storage-status').textContent = 'Could not save locally. Changes last until this tab closes.';
  }
  render();
}

function cell(content) {
  const td = document.createElement('td');
  if (content instanceof Node) td.append(content);
  else td.textContent = content;
  return td;
}

function button(label, handler) {
  const b = document.createElement('button');
  b.className = 'small-button';
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', handler);
  return b;
}

function render() {
  const stats = summarize(records);
  $('stat-total').textContent = stats.total;
  $('stat-open').textContent = stats.open;
  $('stat-completed').textContent = stats.completed;
  const visible = filterRecords(records, { query: $('search').value, type: $('filter-type').value, status: $('filter-status').value });
  $('result-count').textContent = visible.length + ' of ' + records.length + ' records';
  $('empty').hidden = visible.length !== 0;
  const body = $('record-list');
  body.replaceChildren();
  for (const record of visible) {
    const row = document.createElement('tr');
    const title = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = record.title;
    const ref = document.createElement('small');
    ref.textContent = record.id;
    title.append(name, ref);
    const badge = document.createElement('span');
    badge.className = 'status ' + record.status.toLowerCase().replaceAll(' ', '-');
    badge.textContent = record.status;
    const actions = document.createElement('div');
    actions.className = 'row-actions';
    actions.append(button('View', () => showSummary(record)), button('Edit', () => openForm(record)));
    row.append(cell(title), cell(record.type), cell(record.owner), cell(record.date), cell(badge), cell(actions));
    body.append(row);
  }
}

function openForm(record = null) {
  editingId = record?.id ?? null;
  $('record-dialog-title').textContent = record ? 'Edit record' : 'New record';
  form.reset();
  $('form-error').hidden = true;
  if (record) for (const key of ['title', 'type', 'owner', 'date', 'status', 'notes']) form.elements.namedItem(key).value = record[key];
  else {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    form.elements.namedItem('date').value = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  }
  dialog.showModal();
  form.elements.namedItem('title').focus();
}

function fillSummary(target, record) {
  target.replaceChildren($('summary-template').content.cloneNode(true));
  for (const el of target.querySelectorAll('[data-field]')) el.textContent = record[el.dataset.field] || '—';
}

function showSummary(record) {
  fillSummary($('preview-content'), record);
  fillSummary($('print-view'), record);
  preview.showModal();
}

form.addEventListener('submit', e => {
  e.preventDefault();
  try {
    persist(saveRecord(records, Object.fromEntries(new FormData(form)), editingId));
    dialog.close();
    $('add-record').focus();
  } catch (error) {
    $('form-error').textContent = error.message;
    $('form-error').hidden = false;
  }
});

$('add-record').addEventListener('click', () => openForm());
for (const id of ['close-form', 'cancel-form']) $(id).addEventListener('click', () => dialog.close());
for (const id of ['close-preview', 'cancel-preview']) $(id).addEventListener('click', () => preview.close());
$('print-record').addEventListener('click', () => window.print());
for (const id of ['search', 'filter-type', 'filter-status']) $(id).addEventListener('input', render);
$('reset-data').addEventListener('click', () => {
  if (!window.confirm('Replace all records in this demo with the original fictional sample records?')) return;
  $('search').value = ''; $('filter-type').value = ''; $('filter-status').value = '';
  persist(sampleRecords());
});
$('export-records').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = 'itms-community-records.json'; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
if (storageAvailable) $('storage-status').textContent = 'Local demo storage';
render();
