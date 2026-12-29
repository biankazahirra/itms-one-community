// Pure domain functions shared by the browser and the automated tests.
export const TYPES = ['Request', 'Service record', 'Document record'];
export const STATUSES = ['Draft', 'In progress', 'Completed'];
export const STORAGE_KEY = 'itms-community-v1';
export const sampleRecords = () => [
  { id: 'REC-0001', title: 'Equipment inspection request', type: 'Request', owner: 'Demo Team A', date: '2026-01-07', status: 'In progress', notes: 'Prepare a checklist for fictional office equipment.' },
  { id: 'REC-0002', title: 'Workspace maintenance summary', type: 'Service record', owner: 'Demo Team B', date: '2026-01-06', status: 'Completed', notes: 'Sample maintenance task completed and recorded.' },
  { id: 'REC-0003', title: 'Meeting notes register', type: 'Document record', owner: 'Demo Team A', date: '2026-01-05', status: 'Draft', notes: 'Draft outline for a fictional planning meeting.' },
  { id: 'REC-0004', title: 'Training material catalog', type: 'Document record', owner: 'Demo Team C', date: '2026-01-04', status: 'Completed', notes: 'Sample index of training materials.' }
];

export function validateRecord(input) {
  const title = String(input.title ?? '').trim();
  const owner = String(input.owner ?? '').trim();
  const notes = String(input.notes ?? '').trim();
  const { type, status, date } = input;
  if (!title || title.length > 100) throw new Error('Enter a title of 1–100 characters.');
  if (!owner || owner.length > 80) throw new Error('Enter an owner of 1–80 characters.');
  if (!TYPES.includes(type)) throw new Error('Choose a supported record type.');
  if (!STATUSES.includes(status)) throw new Error('Choose a supported status.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) throw new Error('Enter a valid date.');
  if (notes.length > 1500) throw new Error('Notes must be 1,500 characters or fewer.');
  return { title, type, owner, date, status, notes };
}

export function nextReference(records) {
  const max = records.reduce((n, r) => Math.max(n, /^REC-\d+$/.test(r.id) ? Number(r.id.slice(4)) : 0), 0);
  return 'REC-' + String(max + 1).padStart(4, '0');
}

export function saveRecord(records, input, editingId = null) {
  const fields = validateRecord(input);
  if (editingId !== null) {
    if (!records.some(r => r.id === editingId)) throw new Error('Record not found.');
    return records.map(r => r.id === editingId ? { ...fields, id: editingId } : r);
  }
  return [...records, { ...fields, id: nextReference(records) }];
}

export function filterRecords(records, { query = '', type = '', status = '' } = {}) {
  const needle = query.trim().toLowerCase();
  return records.filter(r => (!type || r.type === type) && (!status || r.status === status) &&
    (!needle || [r.id, r.title, r.owner, r.notes].some(v => v.toLowerCase().includes(needle))))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export function summarize(records) {
  return { total: records.length, open: records.filter(r => r.status === 'In progress').length, completed: records.filter(r => r.status === 'Completed').length };
}

export function loadRecords(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return sampleRecords();
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error('Invalid data');
    const ids = new Set();
    return data.map(r => {
      if (!r || !/^REC-\d+$/.test(r.id) || ids.has(r.id)) throw new Error('Invalid record reference');
      ids.add(r.id);
      return { ...validateRecord(r), id: r.id };
    });
  } catch { throw new Error('Saved demo data is invalid. Reset the demo to restore sample records.'); }
}
