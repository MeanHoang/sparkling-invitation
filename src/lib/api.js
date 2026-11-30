// Browser-side calls to the invitation API, plus image compression before upload.

export async function saveInvitation(config, existingSave) {
  const isUpdate = Boolean(existingSave && existingSave.id);
  const response = await fetch(isUpdate ? `/api/invitations/${existingSave.id}` : '/api/invitations', {
    method: isUpdate ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config, editKey: isUpdate ? existingSave.editKey : undefined }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không lưu được thiệp');
  return { id: payload.id, editKey: isUpdate ? existingSave.editKey : payload.editKey };
}

export async function loadInvitation(id) {
  const response = await fetch(`/api/invitations/${id}`);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không tìm thấy thiệp');
  return payload.config;
}

export async function submitRsvp(invitationId, answer) {
  const response = await fetch(`/api/invitations/${invitationId}/rsvp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(answer),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không gửi được, hãy thử lại.');
  return payload;
}

// Fire-and-forget: counting a visit must never break the invitation the guest is looking at.
export function trackEvent(invitationId, type) {
  fetch(`/api/invitations/${invitationId}/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type }),
    keepalive: true,
  }).catch(() => {});
}

export async function loadStats(invitationId, editKey) {
  const response = await fetch(`/api/invitations/${invitationId}/stats?editKey=${encodeURIComponent(editKey)}`);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không tải được thống kê.');
  return payload;
}

export async function loadRsvps(invitationId, editKey) {
  const response = await fetch(`/api/invitations/${invitationId}/rsvps?editKey=${encodeURIComponent(editKey)}`);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không tải được danh sách.');
  return payload.rsvps;
}

export async function uploadImage(file) {
  const compressedBlob = await compressImage(file, 1600, 0.82);
  return uploadFile(compressedBlob, replaceExtension(file.name, 'jpg'), 'image');
}

export async function uploadAudio(file) {
  return uploadFile(file, file.name, 'audio');
}

// ---------- helpers ----------

// A stuck connection must end in a clear message, never an endless "uploading…".
const UPLOAD_TIMEOUT_MS = 60000;

async function uploadFile(body, fileName, kind) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
  try {
    const response = await fetch(`/api/uploads?kind=${kind}`, {
      method: 'POST',
      headers: { 'x-file-name': encodeURIComponent(fileName), 'Content-Type': 'application/octet-stream' },
      body,
      signal: controller.signal,
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Không tải lên được');
    return payload;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Tải lên quá lâu. Hãy kiểm tra mạng rồi thử lại.');
    if (error instanceof TypeError) throw new Error('Mất kết nối khi tải lên. Hãy thử lại.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Shrink to at most maxSide px and re-encode as JPEG: phones send 4-8 MB photos, guests should not download that.
async function compressImage(file, maxSide, quality) {
  const source = await decodeImage(file);
  const sourceWidth = source.naturalWidth || source.width;
  const sourceHeight = source.naturalHeight || source.height;
  const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  if (source.close) source.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Không đọc được ảnh'))), 'image/jpeg', quality);
  });
}

// createImageBitmap first; if the browser refuses (some formats), try a plain <img>, which Safari can use for iPhone HEIC photos.
async function decodeImage(file) {
  try {
    return await createImageBitmap(file);
  } catch (error) {
    return decodeWithImageElement(file);
  }
}

function decodeWithImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không đọc được ảnh này. Nếu là ảnh iPhone dạng HEIC, hãy chọn ảnh JPG hoặc PNG.'));
    };
    image.src = objectUrl;
  });
}

function replaceExtension(fileName, extension) {
  return fileName.replace(/\.[^.]+$/, '') + '.' + extension;
}

// Counts one visit per browser tab session, so a refresh does not inflate the numbers.
export function countOncePerVisit(invitationId, eventType) {
  const key = `sparkling:counted:${invitationId}:${eventType}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, '1');
  trackEvent(invitationId, eventType);
}

export async function loadInvitationList() {
  const response = await fetch('/api/invitations');
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không tải được danh sách thiệp.');
  return payload.invitations;
}

export async function deleteInvitation(invitationId, editKey) {
  const response = await fetch(`/api/invitations/${invitationId}?editKey=${encodeURIComponent(editKey)}`, { method: 'DELETE' });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không xoá được thiệp.');
}
