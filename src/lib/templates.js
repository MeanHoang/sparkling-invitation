// Template catalogue: each template is a complete visual style (font, colours, photo frame, decoration, slide transition).

export const TEMPLATES = [
  { id: 'confetti', name: 'Confetti Pop', vibe: 'Vui nhộn, rực rỡ', background: '#ff6a88', accent: '#fff176', font: 'baloo', photoFrame: 'circle', decor: 'balloons', transition: 'slide-up', balloons: ['#ffd43b', '#ffffff', '#ff4d6d', '#74c0fc', '#b197fc'] },
  { id: 'pastel', name: 'Pastel Dream', vibe: 'Nhẹ nhàng, mơ màng', background: '#e0c3fc', accent: '#7c5cc4', font: 'fredoka', photoFrame: 'blob', decor: 'sparkles', transition: 'fade-zoom', balloons: ['#ffc9de', '#c5f6fa', '#e5dbff', '#fff3bf'] },
  { id: 'neon', name: 'Neon Night', vibe: 'Tiệc đêm, cá tính', background: '#1a0638', accent: '#5ef2ff', font: 'grotesk', photoFrame: 'neon', decor: 'sparkles', transition: 'fade-zoom', balloons: ['#5ef2ff', '#ff4dd2', '#b26bff', '#ffe066'] },
  { id: 'gold', name: 'Gold Luxe', vibe: 'Sang trọng, trang trọng', background: '#14110a', accent: '#d9b45a', font: 'playfair', photoFrame: 'arch', decor: 'sparkles', transition: 'wipe', balloons: ['#d9b45a', '#f3e7c4', '#a8832c'] },
  { id: 'kids', name: 'Bé Vui', vibe: 'Dành cho bé, nhiều màu', background: '#4facfe', accent: '#ff6b6b', font: 'fredoka', photoFrame: 'blob', decor: 'balloons', transition: 'slide-left', balloons: ['#ff6b6b', '#ffd43b', '#51cf66', '#f783ac', '#ffffff'] },
  { id: 'minimal', name: 'Editorial', vibe: 'Tối giản, như tạp chí', background: '#f6f3ee', accent: '#111111', font: 'serif', photoFrame: 'rect', decor: 'none', transition: 'cards', balloons: [] },
  { id: 'retro', name: 'Retro Polaroid', vibe: 'Ảnh lưu niệm, hoài cổ', background: '#f4d9a8', accent: '#c0392b', font: 'hand', photoFrame: 'polaroid', decor: 'confetti-dots', transition: 'slide-left', balloons: ['#c0392b', '#e8a33d', '#2f7d6d'] },
];

export const BACKGROUND_SWATCHES = [
  { hex: '#ff6a88', name: 'Hồng' }, { hex: '#e0c3fc', name: 'Tím nhạt' }, { hex: '#4facfe', name: 'Xanh dương' },
  { hex: '#51cf66', name: 'Xanh lá' }, { hex: '#ffd43b', name: 'Vàng' }, { hex: '#f4d9a8', name: 'Kem' },
  { hex: '#f6f3ee', name: 'Trắng ngà' }, { hex: '#1a0638', name: 'Tím đậm' }, { hex: '#14110a', name: 'Đen' },
];
export const ACCENT_SWATCHES = [
  { hex: '#fff176', name: 'Vàng chanh' }, { hex: '#7c5cc4', name: 'Tím' }, { hex: '#ff6b6b', name: 'Đỏ san hô' },
  { hex: '#5ef2ff', name: 'Xanh ngọc' }, { hex: '#d9b45a', name: 'Vàng đồng' }, { hex: '#c0392b', name: 'Đỏ' },
  { hex: '#111111', name: 'Đen' }, { hex: '#ffffff', name: 'Trắng' }, { hex: '#2f9e44', name: 'Xanh lá' },
];

export const EVENT_TYPES = {
  birthday: { name: 'Sinh nhật', emoji: '🎂', kicker: 'Bạn được mời dự sinh nhật', titleTemplate: 'Sinh nhật {host}', closing: 'Hẹn gặp bạn nhé!' },
  party: { name: 'Tiệc / Gặp mặt', emoji: '🥂', kicker: 'Bạn được mời dự tiệc', titleTemplate: 'Tiệc của {host}', closing: 'Rất mong gặp bạn!' },
  announcement: { name: 'Thông báo', emoji: '📣', kicker: 'Thông báo', titleTemplate: 'Thông báo từ {host}', closing: 'Hẹn gặp bạn!' },
  wedding: { name: 'Đám cưới', emoji: '💍', kicker: 'Trân trọng kính mời', titleTemplate: 'Lễ cưới {host}', closing: 'Sự hiện diện của bạn là niềm vui của chúng tôi' },
};

export function buildDefaultConfig() {
  return {
    type: 'birthday',
    template: 'confetti',
    host: '',
    title: '',
    date: '',
    time: '18:00',
    place: '',
    address: '',
    note: '',
    contact: '',
    colors: { background: '', accent: '' },
    photos: { cover: '', gallery: [] },
    music: { mode: 'default', url: '', name: '' },
  };
}

// Fill any missing field (old links, partial configs) with defaults.
export function normalizeConfig(rawConfig) {
  const defaults = buildDefaultConfig();
  const config = rawConfig || {};
  return {
    ...defaults,
    ...config,
    colors: { ...defaults.colors, ...(config.colors || {}) },
    photos: { cover: config.photos?.cover || '', gallery: config.photos?.gallery || [] },
    music: { ...defaults.music, ...(config.music || {}) },
  };
}

// For the editor preview only: empty fields show friendly sample text so the card never looks broken while being filled in.
export function buildDisplayConfig(config) {
  return {
    ...config,
    host: config.host || 'Tên bạn',
    date: config.date || formatDateInput(new Date(Date.now() + 14 * 86400000)),
    place: config.place || 'Tên địa điểm',
    address: config.address || 'Địa chỉ buổi tiệc',
    note: config.note || 'Lời nhắn của bạn sẽ hiện ở đây.',
  };
}

export function findTemplate(templateId) {
  return TEMPLATES.find((template) => template.id === templateId) || TEMPLATES[0];
}

// CSS variables for one invitation: user colours win over the template's own colours.
export function buildThemeVariables(config) {
  const template = findTemplate(config.template);
  const background = config.colors.background || template.background;
  const accent = config.colors.accent || template.accent;
  return {
    '--bg': background,
    '--accent': accent,
    '--ink': pickReadableTextColor(background),
    '--on-accent': pickReadableTextColor(accent),
  };
}

export function buildInvitationTitle(config) {
  if (config.title) return config.title;
  const eventType = EVENT_TYPES[config.type] || EVENT_TYPES.birthday;
  return eventType.titleTemplate.replace('{host}', config.host || '...');
}

export function buildSlideIds(config) {
  const slideIds = ['cover'];
  if (config.photos.gallery.length) slideIds.push('gallery');
  slideIds.push('when', 'where', 'final');
  return slideIds;
}

// ---------- helpers ----------

export function pickReadableTextColor(hexColor) {
  const red = parseInt(hexColor.slice(1, 3), 16);
  const green = parseInt(hexColor.slice(3, 5), 16);
  const blue = parseInt(hexColor.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.62 ? '#1b1b1f' : '#ffffff';
}

export function formatDateInput(date) {
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseEventDate(dateText, timeText) {
  if (!dateText) return null;
  const parsed = new Date(`${dateText}T${timeText || '00:00'}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
