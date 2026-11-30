// HTTP handler shared by the Vite dev server and the production server.
// Routes: POST/PUT/GET /api/invitations, POST /api/uploads, GET /uploads/<file>.
import { promises as fs, createReadStream } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createInvitationRecord, updateInvitationRecord, findInvitationRecordById, addRsvpRecord, listRsvpRecords, recordEventRecord, getStatsRecord, listInvitationRecords, deleteInvitationRecord, EVENT_TYPES } from './storage.js';
import { sanitizeInvitationConfig, sanitizeRsvp } from './sanitize.js';

const UPLOAD_DIR = path.resolve('uploads');
const JSON_LIMIT_BYTES = 64 * 1024;
const UPLOAD_RULES = {
  image: { extensions: ['jpg', 'jpeg', 'png', 'webp'], maxBytes: 6 * 1024 * 1024 },
  audio: { extensions: ['mp3', 'm4a', 'wav', 'ogg', 'aac'], maxBytes: 12 * 1024 * 1024 },
};
const CONTENT_TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac',
};

// Returns true when the request was handled here, false when it should fall through.
export async function handleApiRequest(request, response) {
  const url = new URL(request.url, 'http://localhost');
  try {
    if (url.pathname === '/api/invitations' && request.method === 'POST') return await createInvitation(request, response);
    if (url.pathname === '/api/invitations' && request.method === 'GET') return await listInvitations(response);
    const invitationMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{4,20})$/);
    if (invitationMatch && request.method === 'GET') return await getInvitation(invitationMatch[1], response);
    if (invitationMatch && request.method === 'PUT') return await updateInvitation(invitationMatch[1], request, response);
    if (invitationMatch && request.method === 'DELETE') return await removeInvitation(invitationMatch[1], url, response);
    const rsvpMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{4,20})\/rsvps?$/);
    if (rsvpMatch && request.method === 'POST') return await createRsvp(rsvpMatch[1], request, response);
    if (rsvpMatch && request.method === 'GET') return await getRsvps(rsvpMatch[1], url, response);
    const eventsMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{4,20})\/events$/);
    if (eventsMatch && request.method === 'POST') return await createEvent(eventsMatch[1], request, response);
    const statsMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{4,20})\/stats$/);
    if (statsMatch && request.method === 'GET') return await getStats(statsMatch[1], url, response);
    if (url.pathname === '/api/uploads' && request.method === 'POST') return await saveUpload(url, request, response);
    if (url.pathname.startsWith('/uploads/') && request.method === 'GET') return await serveUpload(url.pathname, request, response);
    return false;
  } catch (error) {
    console.error('[api] failed', request.method, url.pathname, error.message);
    sendJson(response, error.statusCode || 500, { error: error.statusCode ? error.message : 'Server error' });
    return true;
  }
}

// ---------- routes ----------

async function createInvitation(request, response) {
  const body = await readJsonBody(request);
  const record = await createInvitationRecord(sanitizeInvitationConfig(body.config));
  sendJson(response, 201, { id: record.id, editKey: record.editKey });
  return true;
}

async function updateInvitation(id, request, response) {
  const body = await readJsonBody(request);
  const result = await updateInvitationRecord(id, String(body.editKey || ''), sanitizeInvitationConfig(body.config));
  if (result.status === 'not-found') sendJson(response, 404, { error: 'Không tìm thấy thiệp' });
  else if (result.status === 'forbidden') sendJson(response, 403, { error: 'Sai khoá chỉnh sửa' });
  else sendJson(response, 200, { id });
  return true;
}

async function getInvitation(id, response) {
  const record = await findInvitationRecordById(id);
  if (!record) sendJson(response, 404, { error: 'Không tìm thấy thiệp' });
  else sendJson(response, 200, { id: record.id, config: record.config });
  return true;
}

async function createRsvp(id, request, response) {
  if (isRateLimited(request, id, 'rsvp', 8)) throw httpError(429, 'Bạn gửi quá nhanh, hãy thử lại sau ít phút.');
  const rsvp = sanitizeRsvp(await readJsonBody(request));
  if (!rsvp) throw httpError(400, 'Hãy nhập tên và chọn tham dự hoặc không.');
  const result = await addRsvpRecord(id, rsvp);
  if (result.status === 'not-found') sendJson(response, 404, { error: 'Không tìm thấy thiệp' });
  else if (result.status === 'full') sendJson(response, 409, { error: 'Thiệp này đã nhận đủ số lượng xác nhận.' });
  else sendJson(response, 201, { ok: true });
  return true;
}

// The shared management list (no login for now): every invitation with the key needed to edit it.
// This is the one open door to lock behind a login later.
async function listInvitations(response) {
  const records = await listInvitationRecords();
  records.sort((first, second) => String(second.updatedAt).localeCompare(String(first.updatedAt)));
  sendJson(response, 200, {
    invitations: records.map((record) => ({
      id: record.id,
      editKey: record.editKey,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      language: record.config.language,
      template: record.config.template,
      host: record.config.host,
      title: record.config.title,
      date: record.config.date,
      place: record.config.place,
    })),
  });
  return true;
}

async function removeInvitation(id, url, response) {
  const result = await deleteInvitationRecord(id, url.searchParams.get('editKey') || '');
  if (result.status === 'not-found') sendJson(response, 404, { error: 'Không tìm thấy thiệp' });
  else if (result.status === 'forbidden') sendJson(response, 403, { error: 'Sai khoá chỉnh sửa' });
  else sendJson(response, 200, { ok: true });
  return true;
}

async function createEvent(id, request, response) {
  if (isRateLimited(request, id, 'event', 40)) throw httpError(429, 'Quá nhiều yêu cầu.');
  const body = await readJsonBody(request);
  if (!body || !EVENT_TYPES.includes(body.type)) throw httpError(400, 'Loại sự kiện không hợp lệ.');
  const result = await recordEventRecord(id, body.type);
  sendJson(response, result.status === 'ok' ? 201 : 404, result.status === 'ok' ? { ok: true } : { error: 'Không tìm thấy thiệp' });
  return true;
}

async function getStats(id, url, response) {
  const result = await getStatsRecord(id, url.searchParams.get('editKey') || '');
  if (result.status === 'not-found') sendJson(response, 404, { error: 'Không tìm thấy thiệp' });
  else if (result.status === 'forbidden') sendJson(response, 403, { error: 'Sai khoá chỉnh sửa' });
  else sendJson(response, 200, result.stats);
  return true;
}

async function getRsvps(id, url, response) {
  const result = await listRsvpRecords(id, url.searchParams.get('editKey') || '');
  if (result.status === 'not-found') sendJson(response, 404, { error: 'Không tìm thấy thiệp' });
  else if (result.status === 'forbidden') sendJson(response, 403, { error: 'Sai khoá chỉnh sửa' });
  else sendJson(response, 200, { rsvps: result.rsvps });
  return true;
}

async function saveUpload(url, request, response) {
  const kind = url.searchParams.get('kind');
  const rule = UPLOAD_RULES[kind];
  if (!rule) throw httpError(400, 'Loại file không hợp lệ');
  const originalName = decodeURIComponent(String(request.headers['x-file-name'] || 'file'));
  const extension = originalName.split('.').pop().toLowerCase();
  if (!rule.extensions.includes(extension)) throw httpError(400, `Chỉ nhận: ${rule.extensions.join(', ')}`);

  const fileBuffer = await readRawBody(request, rule.maxBytes);
  if (!fileBuffer.length) throw httpError(400, 'File rỗng');
  const storedName = crypto.randomBytes(9).toString('base64url') + '.' + extension;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, storedName), fileBuffer);
  sendJson(response, 201, { url: '/uploads/' + storedName, name: originalName.slice(0, 80) });
  return true;
}

async function serveUpload(pathname, request, response) {
  const fileName = path.basename(pathname);
  const filePath = path.join(UPLOAD_DIR, fileName);
  let stats;
  try {
    stats = await fs.stat(filePath);
  } catch (error) {
    sendJson(response, 404, { error: 'Not found' });
    return true;
  }
  const extension = fileName.split('.').pop().toLowerCase();
  const headers = {
    'Content-Type': CONTENT_TYPES[extension] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(request.headers.range || ''));
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), stats.size - 1) : stats.size - 1;
    response.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stats.size}`, 'Content-Length': end - start + 1 });
    createReadStream(filePath, { start, end }).pipe(response);
  } else {
    response.writeHead(200, { ...headers, 'Content-Length': stats.size });
    createReadStream(filePath).pipe(response);
  }
  return true;
}

// ---------- helpers ----------

// At most `limit` calls per person per invitation per kind in 10 minutes (in memory; enough to stop a script flooding one invitation).
const attemptsByKey = new Map();
function isRateLimited(request, invitationId, kind, limit) {
  const key = `${request.socket.remoteAddress}|${invitationId}|${kind}`;
  const now = Date.now();
  const recent = (attemptsByKey.get(key) || []).filter((time) => now - time < 10 * 60 * 1000);
  recent.push(now);
  attemptsByKey.set(key, recent);
  return recent.length > limit;
}

async function readJsonBody(request) {
  const rawBody = await readRawBody(request, JSON_LIMIT_BYTES);
  try {
    return JSON.parse(rawBody.toString('utf8') || '{}');
  } catch (error) {
    throw httpError(400, 'JSON không hợp lệ');
  }
}

function readRawBody(request, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    request.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > maxBytes) {
        reject(httpError(413, `File quá lớn (tối đa ${Math.round(maxBytes / 1024 / 1024)}MB)`));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => resolve(Buffer.concat(chunks)));
    request.on('error', reject);
  });
}

function sendJson(response, statusCode, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  response.end(body);
}

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}
