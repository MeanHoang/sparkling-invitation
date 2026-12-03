import { pickAutoplay } from './autoplay.js';
import { getTexts, pickLanguage } from './i18n.js';
import { splitTitleLines } from './titleLines.js';
// Template catalogue. Each template is a separate art direction (layout, type, ornament, motion), not a recolour.
// Every palette has four colours: bg (background), ink (main text), accent (main highlight), accent2 (second highlight).

export const TEMPLATES = [
  {
    id: 'luxe', name: 'Luxe Blanc', vibe: 'Trắng tinh tế, nữ tính, như shop mỹ phẩm', transition: 'veil',
    fonts: { display: 'Cormorant', body: 'Be Vietnam Pro' },
    palettes: [
      { id: 'pearl', name: 'Trắng Ngọc Trai', bg: '#fbf8f5', ink: '#2b2523', accent: '#b0826f', accent2: '#ecd9d0' },
      { id: 'blush', name: 'Hồng Phấn', bg: '#f7ebe8', ink: '#3a2a28', accent: '#b4746a', accent2: '#f0cfc8' },
      { id: 'champagne', name: 'Champagne', bg: '#f6f0e5', ink: '#2d2619', accent: '#a98f5e', accent2: '#e8dcc0' },
      { id: 'white', name: 'Trắng Tinh', bg: '#ffffff', ink: '#1c1c1c', accent: '#8f7f76', accent2: '#ece6e2' },
    ],
  },
  {
    id: 'editorial', name: 'Editorial', vibe: 'Bìa tạp chí, chữ lớn, nét mảnh', transition: 'wipe',
    fonts: { display: 'Newsreader', body: 'Inter' },
    palettes: [
      { id: 'paper', name: 'Giấy & Mực', bg: '#efebe3', ink: '#141414', accent: '#d1381f', accent2: '#141414' },
      { id: 'night', name: 'Báo Đêm', bg: '#121212', ink: '#f1ece2', accent: '#e8c547', accent2: '#f1ece2' },
      { id: 'slate', name: 'Xám Xanh', bg: '#dde4e7', ink: '#10222b', accent: '#0e6b7a', accent2: '#10222b' },
      { id: 'peach', name: 'Kem Đào', bg: '#f5e4d6', ink: '#2a1a14', accent: '#c4573a', accent2: '#2a1a14' },
    ],
  },
  {
    id: 'letter', name: 'Thư Mộc', vibe: 'Giấy xé, dấu sáp đồng, hoa oải hương', transition: 'fade-zoom',
    fonts: { display: 'Cormorant Garamond', body: 'Be Vietnam Pro' },
    palettes: [
      { id: 'kraft', name: 'Nâu Thư Tay', bg: '#efe4d4', ink: '#4a3a31', accent: '#b0713a', accent2: '#d8b9a6' },
      { id: 'lavender', name: 'Oải Hương', bg: '#e9e3ea', ink: '#43354a', accent: '#86619a', accent2: '#cdb8d6' },
      { id: 'olive', name: 'Lá Ô Liu', bg: '#e8e7d6', ink: '#3a3d2b', accent: '#7c7b3c', accent2: '#c6c59c' },
      { id: 'rose', name: 'Hồng Đất', bg: '#f1e0da', ink: '#52322e', accent: '#b0604f', accent2: '#e3b9ad' },
    ],
  },
  {
    id: 'sweet', name: 'Hồng Ngọt Ngào', vibe: 'Thẻ kính hồng, huy hiệu tuổi, nút mở thiệp', transition: 'fade-zoom', opening: 'card',
    fonts: { display: 'Baloo 2', body: 'Quicksand' },
    palettes: [
      { id: 'pink', name: 'Hồng Kẹo', bg: '#fde3ee', ink: '#5e2442', accent: '#ec5b8c', accent2: '#f6a91b' },
      { id: 'violet', name: 'Tím Biếc', bg: '#e2dcf8', ink: '#271c5a', accent: '#5a3fd0', accent2: '#f6a91b' },
      { id: 'ocean', name: 'Xanh Dương', bg: '#dbebfb', ink: '#1c3760', accent: '#2f7fe0', accent2: '#f6a91b' },
      { id: 'leaf', name: 'Xanh Lá', bg: '#dff3da', ink: '#22452a', accent: '#35a055', accent2: '#f6b02b' },
    ],
  },
  {
    id: 'retro', name: 'Retro Film', vibe: 'Ảnh phim, giấy cũ, polaroid', transition: 'cards',
    fonts: { display: 'Lora', body: 'Space Mono' },
    palettes: [
      { id: 'old-paper', name: 'Giấy Cũ', bg: '#eadbbf', ink: '#2a2118', accent: '#b5452b', accent2: '#2f6f62' },
      { id: 'kodak', name: 'Vàng Kodak', bg: '#f2e6c6', ink: '#1b2a2a', accent: '#e0a100', accent2: '#c4222c' },
      { id: 'mono', name: 'Đen Trắng', bg: '#d9d6d0', ink: '#161616', accent: '#161616', accent2: '#8a8a8a' },
      { id: 'sunset', name: 'Hoàng Hôn', bg: '#f1d3b5', ink: '#3b1f1a', accent: '#d4553a', accent2: '#7a3b69' },
    ],
  },
  {
    id: 'pop', name: 'Pop Memphis', vibe: 'Hình khối, màu chói, vui tươi', transition: 'circle',
    fonts: { display: 'Bricolage Grotesque', body: 'Be Vietnam Pro' },
    palettes: [
      { id: 'candy-yellow', name: 'Vàng Kẹo', bg: '#ffe45c', ink: '#14122b', accent: '#ff4d8d', accent2: '#2f6bff' },
      { id: 'hot-pink', name: 'Hồng Chói', bg: '#ff8fc0', ink: '#1a0f2b', accent: '#fff04d', accent2: '#2a3cff' },
      { id: 'mint-pop', name: 'Xanh Mint', bg: '#8de8c8', ink: '#0f2a24', accent: '#ff5a3d', accent2: '#7a4dff' },
      { id: 'clean', name: 'Trắng Sạch', bg: '#f7f3ea', ink: '#151515', accent: '#ff4d3d', accent2: '#2f6bff' },
    ],
  },
];

// Icons for the badge on the photo (Hồng Ngọt Ngào). 'age' shows the number worked out from the birth date.
export const BADGE_OPTIONS = [
  { id: 'cake', name: 'Bánh kem' },
  { id: 'age', name: 'Số tuổi' },
  { id: 'balloon', name: 'Bóng bay' },
  { id: 'gift', name: 'Quà tặng' },
  { id: 'party', name: 'Pháo giấy' },
  { id: 'crown', name: 'Vương miện' },
  { id: 'star', name: 'Ngôi sao' },
  { id: 'heart', name: 'Trái tim' },
];
export const BADGE_COLORS = [
  { color: '#f6a91b', name: 'Vàng' }, { color: '#ec5b8c', name: 'Hồng' }, { color: '#8c5cf0', name: 'Tím' },
  { color: '#2f7fe0', name: 'Xanh dương' }, { color: '#35a055', name: 'Xanh lá' }, { color: '#f2703f', name: 'Cam' }, { color: '#e5484d', name: 'Đỏ' },
];

export function buildDefaultConfig() {
  return {
    language: 'vi',
    template: 'luxe',
    palette: 'pearl',
    title: '',
    highlight: '',
    birthDate: '',
    badge: 'cake',
    badgeColor: '',
    inviteTo: '',
    inviteLine: '',
    date: '',
    time: '18:00',
    place: '',
    address: '',
    mapsUrl: '',
    note: '',
    shareTitle: '',
    shareDescription: '',
    shareImage: '',
    contact: '',
    colors: { background: '', accent: '' },
    photos: { cover: '', gallery: [] },
    music: { mode: 'off', url: '', name: '' },
    autoplay: { enabled: false, speed: 1 },
  };
}

// Fill any missing field (old links, partial configs) with defaults.
export function normalizeConfig(rawConfig) {
  const defaults = buildDefaultConfig();
  const config = rawConfig || {};
  return {
    ...defaults,
    ...config,
    title: config.title || config.host || '',
    template: resolveTemplateId(config.template || defaults.template),
    colors: { ...defaults.colors, ...(config.colors || {}) },
    photos: { cover: config.photos?.cover || '', gallery: config.photos?.gallery || [] },
    music: normalizeMusic(config.music, defaults.music),
    autoplay: pickAutoplay(config.autoplay),
    language: pickLanguage(config.language),
  };
}

// Retired designs: invitations saved with an old id open in the design that replaced it (Gold Gala -> Thư Mộc, Dream Glass -> Hồng Ngọt Ngào).
const REPLACED_TEMPLATE_IDS = { gold: 'letter', dream: 'sweet' };
function resolveTemplateId(templateId) {
  return REPLACED_TEMPLATE_IDS[templateId] || templateId;
}

// Old invitations may still say mode 'default' (the removed built-in melody): that now means no music.
function normalizeMusic(rawMusic, defaultMusic) {
  const music = { ...defaultMusic, ...(rawMusic || {}) };
  return { ...music, mode: music.mode === 'custom' ? 'custom' : 'off' };
}

// For the editor preview only: empty fields show friendly sample text so the card never looks broken while being filled in.
export function buildDisplayConfig(config) {
  const sample = getTexts(config.language).sample;
  return {
    ...config,
    title: config.title || sample.title,
    date: config.date || formatDateInput(new Date(Date.now() + 14 * 86400000)),
    place: config.place || sample.place,
    address: config.address || sample.address,
    note: config.note,
  };
}

export function findTemplate(templateId) {
  return TEMPLATES.find((template) => template.id === resolveTemplateId(templateId)) || TEMPLATES[0];
}

export function findPalette(template, paletteId) {
  return template.palettes.find((palette) => palette.id === paletteId) || template.palettes[0];
}

// CSS variables for one invitation: custom colours (if the user picked any) win over the palette.
export function buildThemeVariables(config) {
  const template = findTemplate(config.template);
  const palette = findPalette(template, config.palette);
  const background = config.colors.background || palette.bg;
  const accent = config.colors.accent || palette.accent;
  const ink = config.colors.background ? pickReadableTextColor(background) : palette.ink;
  return {
    '--bg': background,
    '--ink': ink,
    '--accent': accent,
    '--accent2': config.colors.accent ? accent : palette.accent2,
    '--on-accent': pickReadableTextColor(accent),
  };
}

// The title on one line (browser tab, lists): line breaks become spaces.
export function buildInvitationTitle(config) {
  return splitTitleLines(config.title).map((words) => words.join(' ')).join(' ');
}

export function buildSlideIds(config) {
  const slideIds = ['cover'];
  if (config.photos.gallery.length) slideIds.push('gallery');
  slideIds.push('when', 'where', 'final');
  return slideIds;
}

// Facts shared by every cover layout.
export function buildCoverFacts(config) {
  const texts = getTexts(config.language);
  const eventText = texts.event;
  const eventDate = parseEventDate(config.date, config.time);
  const age = computeAge(config.birthDate, eventDate);
  const pad = (number) => String(number).padStart(2, '0');
  return {
    kicker: eventText.kicker,
    issueLabel: eventText.issueLabel,
    titleLines: splitTitleLines(config.title),
    titleWords: splitTitleLines(config.title).flat(),
    monogram: Array.from(config.title || 'T')[0].toUpperCase(),
    sealMark: '\u2665\uFE0E', // heart as plain text (U+FE0E) so it takes the palette colour instead of a fixed red emoji; decorative mark on seals and crests; the first letter of a title means nothing to a guest
    highlight: age ? String(age) : config.highlight, // the big number on the cover is the age; old invitations keep the number typed by hand
    age,
    ageLabel: eventText.ageLabel,
    badgeKind: pickBadgeKind(config.badge, age),
    badgeColor: config.badgeColor,
    ageLine: age ? eventText.ageLine(age) : '',
    dateShort: eventDate ? `${pad(eventDate.getDate())}.${pad(eventDate.getMonth() + 1)}.${eventDate.getFullYear()}` : '',
    dateSpaced: eventDate ? `${pad(eventDate.getDate())} · ${pad(eventDate.getMonth() + 1)} · ${eventDate.getFullYear()}` : '',
    time: config.time,
    place: config.place,
    photo: config.photos.cover,
  };
}

// ---------- helpers ----------

export function pickReadableTextColor(hexColor) {
  const red = parseInt(hexColor.slice(1, 3), 16);
  const green = parseInt(hexColor.slice(3, 5), 16);
  const blue = parseInt(hexColor.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.62 ? '#14141a' : '#ffffff';
}

export function formatDateInput(date) {
  const pad = (number) => String(number).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Which icon the badge shows; "age" needs a birth date, otherwise the cake stands in.
function pickBadgeKind(badgeId, age) {
  const option = BADGE_OPTIONS.find((candidate) => candidate.id === badgeId) || BADGE_OPTIONS[0];
  return option.id === 'age' && !age ? BADGE_OPTIONS[0].id : option.id;
}

// The age the person turns in the year of the party; empty when the birth date is missing, in the future or absurd.
export function computeAge(birthDateText, eventDate) {
  const birth = parseEventDate(birthDateText, '');
  if (!birth || !eventDate) return 0;
  const age = eventDate.getFullYear() - birth.getFullYear();
  return age >= 1 && age <= 120 ? age : 0;
}

export function parseEventDate(dateText, timeText) {
  if (!dateText) return null;
  const parsed = new Date(`${dateText}T${timeText || '00:00'}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
