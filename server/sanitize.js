// Whitelist + clamp every field of an invitation config. Anything unknown is dropped.
import { isGoogleMapsUrl } from '../src/lib/mapsLink.js';
import { pickAutoplay } from '../src/lib/autoplay.js';

const TYPES = ['birthday', 'party', 'announcement', 'wedding'];
const TEMPLATE_ID_PATTERN = /^[a-z0-9-]{2,30}$/;
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const UPLOAD_URL_PATTERN = /^\/uploads\/[A-Za-z0-9_-]+\.[a-z0-9]{2,5}$/;

export function sanitizeInvitationConfig(rawConfig) {
  const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  return {
    type: TYPES.includes(config.type) ? config.type : 'birthday',
    template: TEMPLATE_ID_PATTERN.test(config.template) ? config.template : 'editorial',
    palette: TEMPLATE_ID_PATTERN.test(config.palette) ? config.palette : '',
    highlight: clampText(config.highlight, 6),
    host: clampText(config.host, 60),
    title: clampText(config.title, 90),
    date: /^\d{4}-\d{2}-\d{2}$/.test(config.date) ? config.date : '',
    time: /^\d{2}:\d{2}$/.test(config.time) ? config.time : '',
    place: clampText(config.place, 90),
    address: clampText(config.address, 160),
    mapsUrl: typeof config.mapsUrl === 'string' && isGoogleMapsUrl(config.mapsUrl.trim()) ? config.mapsUrl.trim() : '',
    note: clampText(config.note, 280),
    contact: clampText(config.contact, 30),
    colors: {
      background: pickColor(config.colors?.background),
      accent: pickColor(config.colors?.accent),
    },
    photos: {
      cover: pickUploadUrl(config.photos?.cover),
      gallery: (Array.isArray(config.photos?.gallery) ? config.photos.gallery : []).map(pickUploadUrl).filter(Boolean).slice(0, 4),
    },
    autoplay: pickAutoplay(config.autoplay),
    music: {
      mode: ['default', 'custom', 'off'].includes(config.music?.mode) ? config.music.mode : 'default',
      url: pickUploadUrl(config.music?.url),
      name: clampText(config.music?.name, 80),
    },
  };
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
