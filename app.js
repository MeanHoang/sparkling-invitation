// Invitation builder. State lives in the URL hash (#c=<base64 json>), so no backend is needed.
// Guest view = the scroll story. Editor view = form + a phone-sized iframe running the same story in embed mode.

const editorEl = document.getElementById('editor');
const guestEl = document.getElementById('guest');
const formEl = document.getElementById('form');
const previewFrame = document.getElementById('preview-frame');

let state = { ...DEFAULTS, date: getDefaultDate() };
const isEmbed = new URLSearchParams(location.search).get('embed') === '1';

init();

// ---------- main flow ----------

function init() {
  const shared = readStateFromHash();
  if (shared || isEmbed) {
    state = { ...DEFAULTS, date: getDefaultDate(), ...(shared || {}) };
    showGuest();
  } else {
    showEditor();
  }
  window.addEventListener('hashchange', () => location.reload());
}

function showGuest() {
  guestEl.hidden = false;
  const host = document.getElementById('story-host');
  renderStory(host, state, { embed: isEmbed });
  if (isEmbed) {
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent) return;
      const scrollY = window.scrollY;
      state = { ...DEFAULTS, ...event.data };
      renderStory(host, state, { embed: true });
      window.scrollTo(0, scrollY);
    });
    window.parent.postMessage({ type: 'story-ready' }, '*');
  }
}

function showEditor() {
  editorEl.hidden = false;
  buildTypeOptions();
  buildThemePicker();
  fillForm();
  formEl.addEventListener('input', onFormInput);
  document.getElementById('copy').addEventListener('click', copyLink);
  window.addEventListener('message', (event) => {
    if (event.source === previewFrame.contentWindow && event.data.type === 'story-ready') sendStateToPreview();
  });
  previewFrame.src = 'index.html?embed=1';
  refreshOpenLink();
}

function onFormInput() {
  const formValues = new FormData(formEl);
  for (const [key, value] of formValues.entries()) state[key] = String(value).trim();
  sendStateToPreview();
  refreshOpenLink();
}

function sendStateToPreview() {
  previewFrame.contentWindow.postMessage(state, '*');
}

function refreshOpenLink() {
  document.getElementById('open').href = buildShareUrl();
}

// ---------- actions ----------

function downloadIcs(invitation, title, when) {
  const end = new Date(when.getTime() + 3 * 3600000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//sparkling-invitation//VI',
    'BEGIN:VEVENT',
    'UID:' + when.getTime() + '@sparkling-invitation',
    'DTSTAMP:' + formatIcsUtc(new Date()),
    'DTSTART:' + formatIcsUtc(when),
    'DTEND:' + formatIcsUtc(end),
    'SUMMARY:' + icsEscape(title),
    'LOCATION:' + icsEscape([invitation.place, invitation.address].filter(Boolean).join(', ')),
    'DESCRIPTION:' + icsEscape(invitation.note || ''),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'thiep-moi.ics';
  link.click();
  URL.revokeObjectURL(link.href);
}

async function copyLink() {
  const note = document.getElementById('copied');
  try {
    await navigator.clipboard.writeText(buildShareUrl());
    note.textContent = 'Đã sao chép link. Gửi cho bạn bè nhé!';
  } catch (error) {
    note.textContent = 'Không sao chép được tự động, hãy bấm "Mở thiệp" rồi copy link.';
  }
}

// ---------- form helpers ----------

function buildTypeOptions() {
  const select = document.getElementById('f-type');
  select.innerHTML = Object.entries(TYPES)
    .map(([key, type]) => `<option value="${key}">${type.emoji} ${type.name}</option>`)
    .join('');
}

function buildThemePicker() {
  const wrap = document.getElementById('themes');
  wrap.innerHTML = Object.entries(THEMES)
    .map(([key, theme]) => `
      <label class="theme-opt">
        <input type="radio" name="theme" value="${key}" />
        <span class="swatch" data-theme="${key}"></span>
        <span class="theme-name">${theme.name}</span>
      </label>`)
    .join('');
}

function fillForm() {
  for (const [key, value] of Object.entries(state)) {
    const field = formEl.elements[key];
    if (field) field.value = value;
  }
}

// ---------- state <-> url ----------

function buildShareUrl() {
  const json = JSON.stringify(state);
  const encoded = btoa(unescape(encodeURIComponent(json)));
  return location.origin + location.pathname + '#c=' + encoded;
}

function readStateFromHash() {
  const match = location.hash.match(/^#c=(.+)$/);
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(escape(atob(match[1]))));
  } catch (error) {
    return null;
  }
}

// ---------- small utilities ----------

function parseDateTime(date, time) {
  if (!date) return null;
  const parsed = new Date(`${date}T${time || '00:00'}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getDefaultDate() {
  const next = new Date(Date.now() + 14 * 86400000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`;
}

function formatIcsUtc(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function icsEscape(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));
}
