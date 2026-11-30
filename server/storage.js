// Invitation storage. Today: one JSON file. Later: swap this file for a Firestore version with the same four functions.
// Firestore plan: collection "invitations", document id = invitation id, fields = the record below.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_FILE = path.resolve('data/invitations.json');

export async function createInvitationRecord(invitationConfig) {
  const records = await readAllRecords();
  const record = {
    id: generateInvitationId(records),
    editKey: crypto.randomBytes(12).toString('base64url'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    config: invitationConfig,
  };
  records[record.id] = record;
  await writeAllRecords(records);
  return record;
}

export async function updateInvitationRecord(id, editKey, invitationConfig) {
  const records = await readAllRecords();
  const record = records[id];
  if (!record) return { status: 'not-found', record: null };
  if (record.editKey !== editKey) return { status: 'forbidden', record: null };
  record.config = invitationConfig;
  record.updatedAt = new Date().toISOString();
  await writeAllRecords(records);
  return { status: 'ok', record };
}

export async function findInvitationRecordById(id) {
  const records = await readAllRecords();
  return records[id] || null;
}

// ---------- helpers ----------

function generateInvitationId(records) {
  let id = crypto.randomBytes(5).toString('base64url');
  while (records[id]) id = crypto.randomBytes(5).toString('base64url');
  return id;
}

async function readAllRecords() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

// Write to a temp file then rename, so a crash never leaves a half-written file.
let writeQueue = Promise.resolve();
function writeAllRecords(records) {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    const tempFile = DATA_FILE + '.tmp';
    await fs.writeFile(tempFile, JSON.stringify(records, null, 2));
    await fs.rename(tempFile, DATA_FILE);
  });
  return writeQueue;
}
