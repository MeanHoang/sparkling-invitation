// Invitation storage backed by JSON files in data/. Used while Firestore is not set up; storageFirestore.js has the same functions.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const INVITATIONS_FILE = path.resolve('data/invitations.json');
const RSVPS_FILE = path.resolve('data/rsvps.json');
const SECURITY_FILE = path.resolve('data/security.json');
const EVENTS_FILE = path.resolve('data/events.json');
const MAX_RSVPS_PER_INVITATION = 300;

// desiredId = the custom link name the owner typed (already validated); null when it is taken.
export async function createInvitationRecord(invitationConfig, desiredId = '') {
  const records = await readJsonFile(INVITATIONS_FILE);
  if (desiredId && records[desiredId]) return null;
  const record = {
    id: desiredId || generateInvitationId(records),
    editKey: crypto.randomBytes(12).toString('base64url'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: invitationConfig,
  };
  records[record.id] = record;
  await writeJsonFile(INVITATIONS_FILE, records);
  return record;
}

export async function updateInvitationRecord(id, editKey, invitationConfig) {
  const records = await readJsonFile(INVITATIONS_FILE);
  const record = records[id];
  if (!record) return { status: 'not-found', record: null };
  if (record.editKey !== editKey) return { status: 'forbidden', record: null };
  record.config = invitationConfig;
  record.updatedAt = new Date().toISOString();
  await writeJsonFile(INVITATIONS_FILE, records);
  return { status: 'ok', record };
}

// Moves an invitation (with its replies and counters) to a new link name. The old link stops working.
export async function renameInvitationRecord(id, editKey, newId) {
  const records = await readJsonFile(INVITATIONS_FILE);
  const record = records[id];
  if (!record) return { status: 'not-found' };
  if (record.editKey !== editKey) return { status: 'forbidden' };
  if (id === newId) return { status: 'ok', id };
  if (records[newId]) return { status: 'taken' };
  records[newId] = { ...record, id: newId, updatedAt: new Date().toISOString() };
  delete records[id];
  await writeJsonFile(INVITATIONS_FILE, records);
  for (const file of [RSVPS_FILE, EVENTS_FILE]) {
    const data = await readJsonFile(file);
    if (data[id]) {
      data[newId] = data[id];
      delete data[id];
      await writeJsonFile(file, data);
    }
  }
  return { status: 'ok', id: newId };
}

// Removes the invitation together with its replies and counters.
export async function deleteInvitationRecord(id, editKey) {
  const records = await readJsonFile(INVITATIONS_FILE);
  const record = records[id];
  if (!record) return { status: 'not-found' };
  if (record.editKey !== editKey) return { status: 'forbidden' };
  delete records[id];
  await writeJsonFile(INVITATIONS_FILE, records);
  for (const file of [RSVPS_FILE, EVENTS_FILE]) {
    const data = await readJsonFile(file);
    if (data[id]) {
      delete data[id];
      await writeJsonFile(file, data);
    }
  }
  return { status: 'ok' };
}

export async function listInvitationRecords() {
  return Object.values(await readJsonFile(INVITATIONS_FILE));
}

export async function findInvitationRecordById(id) {
  const records = await readJsonFile(INVITATIONS_FILE);
  return records[id] || null;
}

// A guest's answer: { name, attending: 'yes' | 'no', wish }.
export async function addRsvpRecord(invitationId, rsvp) {
  if (!(await findInvitationRecordById(invitationId))) return { status: 'not-found' };
  const allRsvps = await readJsonFile(RSVPS_FILE);
  const rsvps = allRsvps[invitationId] || [];
  if (rsvps.length >= MAX_RSVPS_PER_INVITATION) return { status: 'full' };
  rsvps.push({ name: rsvp.name, attending: rsvp.attending, wish: rsvp.wish || '', createdAt: new Date().toISOString() });
  allRsvps[invitationId] = rsvps;
  await writeJsonFile(RSVPS_FILE, allRsvps);
  return { status: 'ok' };
}

export async function listRsvpRecords(invitationId, editKey) {
  const record = await findInvitationRecordById(invitationId);
  if (!record) return { status: 'not-found', rsvps: [] };
  if (record.editKey !== editKey) return { status: 'forbidden', rsvps: [] };
  const allRsvps = await readJsonFile(RSVPS_FILE);
  return { status: 'ok', rsvps: allRsvps[invitationId] || [] };
}

// Guest activity counters: 'view' (opened the link), 'open' (opened the envelope), 'finish' (reached the last page).
export const EVENT_TYPES = ['view', 'open', 'finish'];

export async function recordEventRecord(invitationId, eventType) {
  if (!(await findInvitationRecordById(invitationId))) return { status: 'not-found' };
  const allEvents = await readJsonFile(EVENTS_FILE);
  const events = allEvents[invitationId] || { totals: { view: 0, open: 0, finish: 0 }, byDay: {} };
  const day = new Date().toISOString().slice(0, 10);
  events.totals[eventType] += 1;
  if (eventType === 'view') events.byDay[day] = (events.byDay[day] || 0) + 1;
  allEvents[invitationId] = events;
  await writeJsonFile(EVENTS_FILE, allEvents);
  return { status: 'ok' };
}

export async function getStatsRecord(invitationId, editKey) {
  const record = await findInvitationRecordById(invitationId);
  if (!record) return { status: 'not-found' };
  if (record.editKey !== editKey) return { status: 'forbidden' };
  const allEvents = await readJsonFile(EVENTS_FILE);
  const events = allEvents[invitationId] || { totals: { view: 0, open: 0, finish: 0 }, byDay: {} };
  const rsvps = (await readJsonFile(RSVPS_FILE))[invitationId] || [];
  return {
    status: 'ok',
    stats: {
      views: events.totals.view,
      opens: events.totals.open,
      finishes: events.totals.finish,
      rsvpYes: rsvps.filter((rsvp) => rsvp.attending === 'yes').length,
      rsvpNo: rsvps.filter((rsvp) => rsvp.attending === 'no').length,
      viewsByDay: events.byDay,
    },
  };
}

// Logs wrong admin-code attempts per network address. No auto-blocking here — this is only a list the owner reads
// to go block the address himself on another service (Cloudflare, his router, etc.).
const LOG_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // keep 7 days of history

export async function recordAdminAttempt(address, userAgent) {
  const log = await readJsonFile(SECURITY_FILE);
  const entry = log[address] || { count: 0, firstFailAt: new Date().toISOString() };
  entry.count += 1;
  entry.lastFailAt = new Date().toISOString();
  entry.userAgent = userAgent;
  log[address] = entry;
  await writeJsonFile(SECURITY_FILE, log);
}

// Every address with a failed try in the last LOG_WINDOW_MS — newest first.
export async function listSecurityEvents() {
  const log = await readJsonFile(SECURITY_FILE);
  const now = Date.now();
  return Object.entries(log)
    .filter(([, entry]) => now - new Date(entry.lastFailAt).getTime() <= LOG_WINDOW_MS)
    .map(([address, entry]) => ({ address, ...entry }))
    .sort((first, second) => String(second.lastFailAt).localeCompare(String(first.lastFailAt)));
}

export async function clearSecurityEvents() {
  await writeJsonFile(SECURITY_FILE, {});
  return { status: 'ok' };
}

// ---------- helpers ----------

function generateInvitationId(records) {
  let id = crypto.randomBytes(5).toString('base64url');
  while (records[id]) id = crypto.randomBytes(5).toString('base64url');
  return id;
}

async function readJsonFile(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

// Writes go through one queue and use temp file + rename, so a crash never leaves a half-written file.
let writeQueue = Promise.resolve();
function writeJsonFile(filePath, data) {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tempFile = filePath + '.tmp';
    await fs.writeFile(tempFile, JSON.stringify(data, null, 2));
    await fs.rename(tempFile, filePath);
  });
  return writeQueue;
}
