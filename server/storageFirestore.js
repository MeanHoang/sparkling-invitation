// Invitation storage in Firestore. Same functions as storageJson.js.
// Layout: invitations/{id}                      -> { editKey, createdAt, updatedAt, config }
//         invitations/{id}/rsvps/{randomId}     -> { name, attending, wish, createdAt }
//         invitations/{id}/stats/summary        -> { view, open, finish }   (counters)
//         invitations/{id}/stats/day-YYYY-MM-DD -> { view }                 (visits per day)
import crypto from 'node:crypto';
import { getDocument, setDocument, createDocument, deleteDocument, listDocuments, incrementField } from './firestore.js';

const MAX_RSVPS_PER_INVITATION = 300;
export const EVENT_TYPES = ['view', 'open', 'finish'];

// desiredId = the custom link name the owner typed (already validated); null when it is taken.
export async function createInvitationRecord(invitationConfig, desiredId = '') {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = desiredId || crypto.randomBytes(5).toString('base64url');
    const now = new Date().toISOString();
    const record = { editKey: crypto.randomBytes(12).toString('base64url'), createdAt: now, updatedAt: now, config: invitationConfig };
    if (await createDocument(`invitations/${id}`, record)) return { id, ...record };
    if (desiredId) return null;
  }
  throw new Error('Không tạo được mã thiệp, hãy thử lại.');
}

export async function updateInvitationRecord(id, editKey, invitationConfig) {
  const record = await getDocument(`invitations/${id}`);
  if (!record) return { status: 'not-found', record: null };
  if (record.editKey !== editKey) return { status: 'forbidden', record: null };
  const { id: ignoredId, ...fields } = record;
  const updated = { ...fields, config: invitationConfig, updatedAt: new Date().toISOString() };
  await setDocument(`invitations/${id}`, updated);
  return { status: 'ok', record: { id, ...updated } };
}

export async function findInvitationRecordById(id) {
  return getDocument(`invitations/${id}`);
}

// Moves an invitation (with its replies and counters) to a new link name: copy everything, then delete the old one. The old link stops working.
export async function renameInvitationRecord(id, editKey, newId) {
  const record = await findInvitationRecordById(id);
  if (!record) return { status: 'not-found' };
  if (record.editKey !== editKey) return { status: 'forbidden' };
  if (id === newId) return { status: 'ok', id };
  const { id: ignoredId, ...fields } = record;
  if (!(await createDocument(`invitations/${newId}`, { ...fields, updatedAt: new Date().toISOString() }))) return { status: 'taken' };
  for (const collection of ['rsvps', 'stats']) {
    const documents = await listDocuments(`invitations/${id}/${collection}`);
    await Promise.all(documents.map(({ id: documentId, ...data }) => setDocument(`invitations/${newId}/${collection}/${documentId}`, data)));
  }
  await deleteInvitationRecord(id, editKey);
  return { status: 'ok', id: newId };
}

// Firestore does not delete sub-collections with their parent, so replies and counters are removed first.
export async function deleteInvitationRecord(id, editKey) {
  const record = await findInvitationRecordById(id);
  if (!record) return { status: 'not-found' };
  if (record.editKey !== editKey) return { status: 'forbidden' };
  for (const collection of ['rsvps', 'stats']) {
    const documents = await listDocuments(`invitations/${id}/${collection}`);
    await Promise.all(documents.map((document) => deleteDocument(`invitations/${id}/${collection}/${document.id}`)));
  }
  await deleteDocument(`invitations/${id}`);
  return { status: 'ok' };
}

export async function listInvitationRecords() {
  return listDocuments('invitations');
}

export async function addRsvpRecord(invitationId, rsvp) {
  if (!(await findInvitationRecordById(invitationId))) return { status: 'not-found' };
  const existing = await listDocuments(`invitations/${invitationId}/rsvps`);
  if (existing.length >= MAX_RSVPS_PER_INVITATION) return { status: 'full' };
  await setDocument(`invitations/${invitationId}/rsvps/${crypto.randomBytes(8).toString('base64url')}`, {
    name: rsvp.name, attending: rsvp.attending, wish: rsvp.wish || '', createdAt: new Date().toISOString(),
  });
  return { status: 'ok' };
}

export async function listRsvpRecords(invitationId, editKey) {
  const record = await findInvitationRecordById(invitationId);
  if (!record) return { status: 'not-found', rsvps: [] };
  if (record.editKey !== editKey) return { status: 'forbidden', rsvps: [] };
  const rsvps = await listDocuments(`invitations/${invitationId}/rsvps`);
  rsvps.sort((first, second) => String(first.createdAt).localeCompare(String(second.createdAt)));
  return { status: 'ok', rsvps: rsvps.map(({ name, attending, wish, createdAt }) => ({ name, attending, wish, createdAt })) };
}

export async function recordEventRecord(invitationId, eventType) {
  if (!(await findInvitationRecordById(invitationId))) return { status: 'not-found' };
  await incrementField(`invitations/${invitationId}/stats/summary`, eventType, 1);
  if (eventType === 'view') await incrementField(`invitations/${invitationId}/stats/day-${new Date().toISOString().slice(0, 10)}`, 'view', 1);
  return { status: 'ok' };
}

export async function getStatsRecord(invitationId, editKey) {
  const record = await findInvitationRecordById(invitationId);
  if (!record) return { status: 'not-found' };
  if (record.editKey !== editKey) return { status: 'forbidden' };
  const statDocuments = await listDocuments(`invitations/${invitationId}/stats`);
  const summary = statDocuments.find((document) => document.id === 'summary') || {};
  const viewsByDay = {};
  for (const document of statDocuments) {
    if (document.id.startsWith('day-')) viewsByDay[document.id.slice(4)] = document.view || 0;
  }
  const rsvps = await listDocuments(`invitations/${invitationId}/rsvps`);
  return {
    status: 'ok',
    stats: {
      views: summary.view || 0,
      opens: summary.open || 0,
      finishes: summary.finish || 0,
      rsvpYes: rsvps.filter((rsvp) => rsvp.attending === 'yes').length,
      rsvpNo: rsvps.filter((rsvp) => rsvp.attending === 'no').length,
      viewsByDay,
    },
  };
}

// Logs wrong admin-code attempts per network address, in collection `security`. No auto-blocking here — this is only
// a list the owner reads to go block the address himself on another service (Cloudflare, his router, etc.).
const LOG_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // keep 7 days of history

export async function recordAdminAttempt(address, userAgent) {
  const docId = encodeURIComponent(address);
  const existing = await getDocument(`security/${docId}`);
  const entry = existing || { address, count: 0, firstFailAt: new Date().toISOString() };
  entry.count += 1;
  entry.lastFailAt = new Date().toISOString();
  entry.userAgent = userAgent;
  await setDocument(`security/${docId}`, entry);
}

// Every address with a failed try in the last LOG_WINDOW_MS — newest first.
export async function listSecurityEvents() {
  const now = Date.now();
  const entries = await listDocuments('security');
  return entries
    .filter((entry) => now - new Date(entry.lastFailAt).getTime() <= LOG_WINDOW_MS)
    .sort((first, second) => String(second.lastFailAt).localeCompare(String(first.lastFailAt)));
}

export async function clearSecurityEvents() {
  const entries = await listDocuments('security');
  await Promise.all(entries.map((entry) => deleteDocument(`security/${entry.id}`)));
  return { status: 'ok' };
}
