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

export async function uploadImage(file) {
  const compressedBlob = await compressImage(file, 1600, 0.82);
  return uploadFile(compressedBlob, replaceExtension(file.name, 'jpg'), 'image');
}

export async function uploadAudio(file) {
  return uploadFile(file, file.name, 'audio');
}

// ---------- helpers ----------

async function uploadFile(body, fileName, kind) {
  const response = await fetch(`/api/uploads?kind=${kind}`, {
    method: 'POST',
    headers: { 'x-file-name': encodeURIComponent(fileName), 'Content-Type': 'application/octet-stream' },
    body,
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || 'Không tải lên được');
  return payload;
}

// Shrink to at most maxSide px and re-encode as JPEG: phones send 4-8 MB photos, guests should not download that.
async function compressImage(file, maxSide, quality) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Không đọc được ảnh'))), 'image/jpeg', quality);
  });
}

function replaceExtension(fileName, extension) {
  return fileName.replace(/\.[^.]+$/, '') + '.' + extension;
}
