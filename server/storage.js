// Invitation storage. Today: JSON files. Later: swap this file for a Firestore version with the same functions.
// Firestore plan: collection "invitations" (document id = invitation id, fields = the record below),
// sub-collection "invitations/{id}/rsvps" (one document per answer).
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const INVITATIONS_FILE = path.resolve('data/invitations.json');
const RSVPS_FILE = path.resolve('data/rsvps.json');
const MAX_RSVPS_PER_INVITATION = 300;

export async function createInvitationRecord(invitationConfig) {
  const records = await readJsonFile(INVITATIONS_FILE);
  const record = {
    id: generateInvitationId(records),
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
