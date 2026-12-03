// HTTP handler shared by the Vite dev server and the production server.
// Routes: /api/config, /api/admin/check, /api/invitations (+ rsvp, events, stats), POST /api/uploads, POST /api/blob-token, GET /uploads/<file> (local only).
// Management routes (create, list, upload) need the shared ADMIN_CODE when it is set; guest routes never do.
import { promises as fs, createReadStream } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createInvitationRecord, updateInvitationRecord, findInvitationRecordById, addRsvpRecord, listRsvpRecords, recordEventRecord, getStatsRecord, listInvitationRecords, deleteInvitationRecord, renameInvitationRecord, recordAdminAttempt, listSecurityEvents, clearSecurityEvents, EVENT_TYPES } from './storage.js';
import { sanitizeInvitationConfig, sanitizeRsvp, pickSlug } from './sanitize.js';
import { sendSharePage } from './sharePage.js';
import { isAdminAllowed, isAdminCodeRequired, getClientAddress } from './auth.js';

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
    if (url.pathname === '/api/config' && request.method === 'GET') return sendConfig(response);
    if (url.pathname === '/api/admin/check' && request.method === 'GET') return await checkAdmin(request, response);
    if (url.pathname === '/api/admin/security' && request.method === 'GET') return await getSecurityEvents(request, response);
    if (url.pathname === '/api/admin/security' && request.method === 'DELETE') return await clearSecurity(request, response);
    if (url.pathname === '/api/invitations' && request.method === 'POST') return await createInvitation(request, response);
    if (url.pathname === '/api/invitations' && request.method === 'GET') return await listInvitations(request, response);
    const invitationMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{3,40})$/);
    if (invitationMatch && request.method === 'GET') return await getInvitation(invitationMatch[1], response);
    if (invitationMatch && request.method === 'PUT') return await updateInvitation(invitationMatch[1], request, response);
    const slugMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{3,40})\/slug$/);
    if (slugMatch && request.method === 'PUT') return await changeInvitationLink(slugMatch[1], request, response);
    if (invitationMatch && request.method === 'DELETE') return await removeInvitation(invitationMatch[1], url, response);
    const rsvpMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{3,40})\/rsvps?$/);
    if (rsvpMatch && request.method === 'POST') return await createRsvp(rsvpMatch[1], request, response);
    if (rsvpMatch && request.method === 'GET') return await getRsvps(rsvpMatch[1], url, response);
    const eventsMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{3,40})\/events$/);
    if (eventsMatch && request.method === 'POST') return await createEvent(eventsMatch[1], request, response);
    const statsMatch = url.pathname.match(/^\/api\/invitations\/([A-Za-z0-9_-]{3,40})\/stats$/);
    if (statsMatch && request.method === 'GET') return await getStats(statsMatch[1], url, response);
    const shareMatch = url.pathname.match(/^\/i\/([A-Za-z0-9_-]{3,40})$/);
    if (shareMatch && request.method === 'GET' && isSharePageEnabled()) return await sendSharePage(shareMatch[1], request, response);
    if (url.pathname === '/api/uploads' && request.method === 'POST') return await saveUpload(url, request, response);
    if (url.pathname === '/api/blob-token' && request.method === 'POST') return await createBlobToken(request, response);
    if (url.pathname.startsWith('/uploads/') && request.method === 'GET') return await serveUpload(url.pathname, request, response);
    return false;
  } catch (error) {
    console.error('[api] failed', request.method, url.pathname, error.message);
    sendJson(response, error.statusCode || 500, { error: error.statusCode ? error.message : 'Server error', needAdminCode: Boolean(error.needAdminCode) });
    return true;
  }
}

// ---------- routes ----------

function sendConfig(response) {
  sendJson(response, 200, { adminCodeRequired: isAdminCodeRequired(), uploads: isBlobMode() ? 'blob' : 'disk' });
  return true;
}

async function checkAdmin(request, response) {
  await requireAdmin(request);
  sendJson(response, 200, { ok: true });
  return true;
}

// Who has been typing the wrong admin code — so the owner can go block that address on another service himself.
async function getSecurityEvents(request, response) {
  await requireAdmin(request);
  sendJson(response, 200, { attempts: await listSecurityEvents() });
  return true;
}

async function clearSecurity(request, response) {
  await requireAdmin(request);
  await clearSecurityEvents();
  sendJson(response, 200, { ok: true });
  return true;
}

async function createInvitation(request, response) {
  await requireAdmin(request);
  const body = await readJsonBody(request);
  const wantedSlug = pickSlug(body.slug);
  if (body.slug && !wantedSlug) throw httpError(400, 'Tên link chỉ gồm chữ không dấu, số và dấu gạch ngang (3 đến 40 ký tự).');
  const record = await createInvitationRecord(sanitizeInvitationConfig(body.config), wantedSlug);
  if (!record) throw httpError(409, 'Tên link này đã có người dùng, hãy chọn tên khác.');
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

async function changeInvitationLink(id, request, response) {
  const body = await readJsonBody(request);
  const newId = pickSlug(body.slug);
  if (!newId) throw httpError(400, 'Tên link chỉ gồm chữ không dấu, số và dấu gạch ngang (3 đến 40 ký tự).');
  const result = await renameInvitationRecord(id, String(body.editKey || ''), newId);
  if (result.status === 'not-found') throw httpError(404, 'Không tìm thấy thiệp');
  if (result.status === 'forbidden') throw httpError(403, 'Sai khoá chỉnh sửa');
  if (result.status === 'taken') throw httpError(409, 'Tên link này đã có người dùng, hãy chọn tên khác.');
  sendJson(response, 200, { id: result.id });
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
async function listInvitations(request, response) {
  await requireAdmin(request);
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
      title: record.config.title || record.config.host || '',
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
  await requireAdmin(request);
  const kind = url.searchParams.get('kind');
  const rule = UPLOAD_RULES[kind];
  if (!rule) throw httpError(400, 'Loại file không hợp lệ');
  const originalName = decodeURIComponent(String(request.headers['x-file-name'] || 'file'));
  const extension = originalName.split('.').pop().toLowerCase();
  if (!rule.extensions.includes(extension)) throw httpError(400, `Chỉ nhận: ${rule.extensions.join(', ')}`);

  // On Vercel the disk is read-only: without the Blob key, say exactly what is missing instead of a vague "Server error".
  if (process.env.VERCEL && !isBlobMode()) throw httpError(503, 'Chưa kết nối kho lưu ảnh (thiếu BLOB_STORE_ID hoặc BLOB_READ_WRITE_TOKEN). Hãy kết nối Blob cho dự án rồi deploy lại.');
  // On Vercel a request body is limited to 4.5MB, so stay under it (compressed photos are far smaller).
  const maxBytes = isBlobMode() ? Math.min(rule.maxBytes, 4 * 1024 * 1024) : rule.maxBytes;
  const fileBuffer = await readRawBody(request, maxBytes);
  if (!fileBuffer.length) throw httpError(400, 'File rỗng');
  const storedName = crypto.randomBytes(9).toString('base64url') + '.' + extension;
  if (isBlobMode()) {
    const { put } = await import('@vercel/blob');
    let blob;
    try {
      blob = await put(`${kind}s/${storedName}`, fileBuffer, { access: 'public', contentType: CONTENT_TYPES[extension], addRandomSuffix: false });
    } catch (error) {
      console.error('[api] blob put failed:', error.message);
      throw httpError(502, `Kho lưu ảnh báo lỗi: ${String(error.message).replace(/^Vercel Blob:\s*/, '').slice(0, 160)}`);
    }
    sendJson(response, 201, { url: blob.url, name: originalName.slice(0, 80) });
    return true;
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, storedName), fileBuffer);
  sendJson(response, 201, { url: '/uploads/' + storedName, name: originalName.slice(0, 80) });
  return true;
}

// Large files (music) go straight from the browser to Blob; this route only hands out the short-lived permission to do that.
async function createBlobToken(request, response) {
  await requireAdmin(request);
  if (!isBlobMode()) throw httpError(400, 'Blob chưa được bật');
  const { handleUploadPresigned } = await import('@vercel/blob/client');
  const { issueSignedToken } = await import('@vercel/blob');
  const body = await readJsonBody(request);
  let result;
  try {
    result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => ({
        token: await issueSignedToken({
          pathname,
          operations: ['put'],
          allowedContentTypes: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/aac'],
          maximumSizeInBytes: UPLOAD_RULES.audio.maxBytes,
          validUntil: Date.now() + 10 * 60 * 1000,
        }),
      }),
    });
  } catch (error) {
    console.error('[api] blob token failed:', error.message);
    throw httpError(502, `Kho lưu nhạc báo lỗi: ${String(error.message).replace(/^Vercel Blob:\s*/, '').slice(0, 160)}`);
  }
  sendJson(response, 200, result);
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

// New Vercel Blob stores give BLOB_STORE_ID (and sign in with Vercel's own token); older ones give BLOB_READ_WRITE_TOKEN. Either means Blob is connected.
function isBlobMode() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

// Link-preview pages only where a built index.html exists (Vercel, npm start); the Vite dev server serves its own.
function isSharePageEnabled() {
  return Boolean(process.env.VERCEL || process.env.SHARE_PAGES);
}

async function requireAdmin(request) {
  const clientAddress = getClientAddress(request);
  if (isAdminAllowed(request)) return;
  await recordAdminAttempt(clientAddress, String(request.headers['user-agent'] || '').slice(0, 200)).catch(() => {});
  if (isRateLimited(request, clientAddress, 'admin-code', 30)) throw httpError(429, 'Nhập sai quá nhiều lần, hãy thử lại sau ít phút.');
  const error = httpError(401, 'Cần mã quản lý');
  error.needAdminCode = true;
  throw error;
}

// At most `limit` calls per person per invitation per kind in 10 minutes (in memory; enough to stop a script flooding one invitation).
const attemptsByKey = new Map();
function isRateLimited(request, invitationId, kind, limit) {
  const key = `${getClientAddress(request)}|${invitationId}|${kind}`;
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
  // Vercel may have read the body already and exposes it as request.body.
  if (request.body !== undefined && request.body !== null) {
    const alreadyRead = typeof request.body === 'string' || Buffer.isBuffer(request.body) ? Buffer.from(request.body) : Buffer.from(JSON.stringify(request.body));
    if (alreadyRead.length > maxBytes) return Promise.reject(httpError(413, `File quá lớn (tối đa ${Math.round(maxBytes / 1024 / 1024)}MB)`));
    return Promise.resolve(alreadyRead);
  }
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
