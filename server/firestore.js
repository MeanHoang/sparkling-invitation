// Minimal Firestore client over the REST API, signed in with the service account file. No extra packages.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const KEY_FILE = path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT || 'serviceAccount.json');
const SCOPE = 'https://www.googleapis.com/auth/datastore';

let credentials = null;
let cachedToken = { value: '', expiresAt: 0 };

// On Vercel the key comes from the FIREBASE_SERVICE_ACCOUNT_JSON environment variable; locally from serviceAccount.json.
export async function isFirestoreConfigured() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) return true;
  try {
    await fs.access(KEY_FILE);
    return true;
  } catch (error) {
    return false;
  }
}

// Returns the document as a plain object, or null when it does not exist.
export async function getDocument(documentPath) {
  const response = await callFirestore('GET', documentPath);
  if (response.status === 404) return null;
  return fromDocument(await readOk(response, 'GET ' + documentPath));
}

// Creates or fully replaces a document.
export async function setDocument(documentPath, data) {
  const response = await callFirestore('PATCH', documentPath, { fields: toFields(data) });
  await readOk(response, 'PATCH ' + documentPath);
}

// Creates a document only if it does not exist yet. Returns false when the id is taken.
export async function createDocument(documentPath, data) {
  const response = await callFirestore('PATCH', documentPath + '?currentDocument.exists=false', { fields: toFields(data) });
  if (response.status === 409 || response.status === 400) return false;
  await readOk(response, 'CREATE ' + documentPath);
  return true;
}

export async function deleteDocument(documentPath) {
  const response = await callFirestore('DELETE', documentPath);
  if (response.status !== 404) await readOk(response, 'DELETE ' + documentPath);
}

// All documents in a collection (a few hundred at most for this app), as plain objects with `id`.
export async function listDocuments(collectionPath) {
  const documents = [];
  let pageToken = '';
  do {
    const response = await callFirestore('GET', `${collectionPath}?pageSize=300${pageToken ? '&pageToken=' + encodeURIComponent(pageToken) : ''}`);
    const body = await readOk(response, 'LIST ' + collectionPath);
    for (const document of body.documents || []) documents.push(fromDocument(document));
    pageToken = body.nextPageToken || '';
  } while (pageToken);
  return documents;
}

// Atomically adds `amount` to a number field (creating the document if needed).
export async function incrementField(documentPath, fieldPath, amount) {
  const { projectId } = await loadCredentials();
  const response = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:commit`, {
    method: 'POST',
    headers: await buildHeaders(),
    body: JSON.stringify({
      writes: [{
        transform: {
          document: `projects/${projectId}/databases/(default)/documents/${documentPath}`,
          fieldTransforms: [{ fieldPath, increment: { integerValue: String(amount) } }],
        },
      }],
    }),
  });
  await readOk(response, 'INCREMENT ' + documentPath);
}

// ---------- helpers ----------

async function callFirestore(method, documentPath, body) {
  const { projectId } = await loadCredentials();
  return fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${documentPath}`, {
    method,
    headers: await buildHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function readOk(response, label) {
  const text = await response.text();
  if (!response.ok) throw new Error(`Firestore ${label} failed: HTTP ${response.status} ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : {};
}

async function buildHeaders() {
  return { Authorization: `Bearer ${await getAccessToken()}`, 'Content-Type': 'application/json' };
}

async function getAccessToken() {
  if (cachedToken.value && Date.now() < cachedToken.expiresAt - 60000) return cachedToken.value;
  const { clientEmail, privateKey, tokenUri } = await loadCredentials();
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64Url(JSON.stringify({ iss: clientEmail, scope: SCOPE, aud: tokenUri, iat: now, exp: now + 3600 }));
  const signature = crypto.sign('RSA-SHA256', Buffer.from(`${header}.${claims}`), privateKey).toString('base64url');
  const response = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${signature}` }),
  });
  const body = await readOk(response, 'token');
  cachedToken = { value: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
  return cachedToken.value;
}

async function loadCredentials() {
  if (!credentials) {
    const file = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || (await fs.readFile(KEY_FILE, 'utf8')));
    credentials = { projectId: file.project_id, clientEmail: file.client_email, privateKey: file.private_key, tokenUri: file.token_uri };
  }
  return credentials;
}

function base64Url(text) {
  return Buffer.from(text).toString('base64url');
}

// Plain JS value <-> Firestore typed value.
function toFields(data) {
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, toValue(value)]));
}

function toValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toValue) } };
  return { mapValue: { fields: toFields(value) } };
}

function fromDocument(document) {
  return { id: document.name.split('/').pop(), ...fromFields(document.fields || {}) };
}

function fromFields(fields) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, fromValue(value)]));
}

function fromValue(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(fromValue);
  if ('mapValue' in value) return fromFields(value.mapValue.fields || {});
  return null;
}
