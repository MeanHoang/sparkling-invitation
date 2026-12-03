// Whitelist + clamp every field of an invitation config. Anything unknown is dropped.
import { isGoogleMapsUrl } from '../src/lib/mapsLink.js';
import { pickAutoplay } from '../src/lib/autoplay.js';
import { pickLanguage } from '../src/lib/i18n.js';
import { normalizeTitleBreaks } from '../src/lib/titleLines.js';

const TEMPLATE_ID_PATTERN = /^[a-z0-9-]{2,30}$/;
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
// Local uploads, or files in this project's Vercel Blob store (https://<store>.public.blob.vercel-storage.com/...).
const UPLOAD_URL_PATTERN = /^(\/uploads\/[A-Za-z0-9_-]+\.[a-z0-9]{2,5}|https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/[A-Za-z0-9_\-./%]{1,200})$/;

export function sanitizeInvitationConfig(rawConfig) {
  const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  return {
    template: TEMPLATE_ID_PATTERN.test(config.template) ? config.template : 'editorial',
    palette: TEMPLATE_ID_PATTERN.test(config.palette) ? config.palette : '',
    highlight: clampText(config.highlight, 6),
    badge: ['cake', 'age', 'balloon', 'gift', 'party', 'crown', 'star', 'heart'].includes(config.badge) ? config.badge : 'cake',
    badgeColor: pickColor(config.badgeColor),
    inviteTo: clampText(config.inviteTo, 60),
    inviteLine: clampText(config.inviteLine, 90),
    birthDate: /^\d{4}-\d{2}-\d{2}$/.test(config.birthDate) ? config.birthDate : '',
    title: clampText(normalizeTitleBreaks(config.title || config.host), 90),
    date: /^\d{4}-\d{2}-\d{2}$/.test(config.date) ? config.date : '',
    time: /^\d{2}:\d{2}$/.test(config.time) ? config.time : '',
    place: clampText(config.place, 90),
    address: clampText(config.address, 160),
    mapsUrl: typeof config.mapsUrl === 'string' && isGoogleMapsUrl(config.mapsUrl.trim()) ? config.mapsUrl.trim() : '',
    note: clampText(config.note, 280),
    shareTitle: clampText(config.shareTitle, 70),
    shareDescription: clampText(config.shareDescription, 160),
    shareImage: pickUploadUrl(config.shareImage),
    contact: clampText(config.contact, 30),
    colors: {
      background: pickColor(config.colors?.background),
      accent: pickColor(config.colors?.accent),
    },
    photos: {
      cover: pickUploadUrl(config.photos?.cover),
      gallery: (Array.isArray(config.photos?.gallery) ? config.photos.gallery : []).map(pickUploadUrl).filter(Boolean).slice(0, 4),
    },
    language: pickLanguage(config.language),
    autoplay: pickAutoplay(config.autoplay),
    music: {
      mode: config.music?.mode === 'custom' ? 'custom' : 'off',
      url: pickUploadUrl(config.music?.url),
      name: clampText(config.music?.name, 80),
    },
  };
}

// A custom link name: lowercase letters, digits and single hyphens, 3 to 40 characters. Returns '' when not usable.
export function pickSlug(value) {
  const slug = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return slug.length >= 3 && slug.length <= 40 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? slug : '';
}

function clampText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function pickColor(value) {
  return typeof value === 'string' && COLOR_PATTERN.test(value) ? value.toLowerCase() : '';
}

function pickUploadUrl(value) {
  return typeof value === 'string' && UPLOAD_URL_PATTERN.test(value) ? value : '';
}

// A guest's answer. Returns null when the answer is not usable.
export function sanitizeRsvp(rawRsvp) {
  const name = clampText(rawRsvp && rawRsvp.name, 60);
  const attending = rawRsvp && rawRsvp.attending;
  if (!name || (attending !== 'yes' && attending !== 'no')) return null;
  return { name, attending, wish: clampText(rawRsvp.wish, 240) };
}
