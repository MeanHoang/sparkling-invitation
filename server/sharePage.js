// The page behind /i/<id> for link previews. Messenger, Zalo and other apps do not run JavaScript, so the title, text and picture
// they show must already be inside the HTML. This reads the built index.html and fills in the invitation's own preview tags.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { findInvitationRecordById } from './storage.js';

const FALLBACK_IMAGE_PATH = '/apple-touch-icon.png';
let cachedIndexHtml = { text: '', loadedAt: 0 };

export async function sendSharePage(invitationId, request, response) {
  const indexHtml = await loadIndexHtml(request);
  if (!indexHtml) return false;
  const record = await findInvitationRecordById(invitationId).catch(() => null);
  const html = record ? injectPreviewTags(indexHtml, record, getOrigin(request), invitationId) : indexHtml;
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': record ? 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' : 'no-cache',
  });
  response.end(html);
  return true;
}

export function buildPreviewFields(config, origin) {
  const title = (config.shareTitle || config.title || 'Thiệp mời').replace(/\s+/g, ' ').trim();
  const description = config.shareDescription || describeEvent(config);
  const image = toAbsoluteUrl(config.shareImage || config.photos?.cover || FALLBACK_IMAGE_PATH, origin);
  return { title, description, image };
}

// "18:00 · 25/12/2026 · Nhà hàng Hoa Sen" when the owner wrote no description of their own.
function describeEvent(config) {
  const [year, month, day] = String(config.date || '').split('-');
  const dateText = year && month && day ? `${day}/${month}/${year}` : '';
  return [config.time, dateText, config.place].filter(Boolean).join(' · ') || 'Bạn nhận được một thiệp mời, bấm để xem nhé.';
}

function injectPreviewTags(indexHtml, record, origin, invitationId) {
  const { title, description, image } = buildPreviewFields(record.config || {}, origin);
  const tags = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(new URL(origin).host)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:url" content="${escapeHtml(`${origin}/i/${invitationId}`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n  ');
  return indexHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace('</head>', `  ${tags}\n</head>`);
}

// Production server reads dist/ from disk; on Vercel the built file is a static asset, so the function fetches it from its own site.
async function loadIndexHtml(request) {
  if (cachedIndexHtml.text && Date.now() - cachedIndexHtml.loadedAt < 5 * 60 * 1000) return cachedIndexHtml.text;
  let text = '';
  try {
    text = await fs.readFile(path.resolve('dist/index.html'), 'utf8');
  } catch (error) {
    try {
      const reply = await fetch(`${getOrigin(request)}/index.html`);
      if (reply.ok) text = await reply.text();
    } catch (fetchError) {
      text = '';
    }
  }
  if (text) cachedIndexHtml = { text, loadedAt: Date.now() };
  return text;
}

function getOrigin(request) {
  const host = request.headers['x-forwarded-host'] || request.headers.host || 'localhost';
  const protocol = request.headers['x-forwarded-proto'] || (String(host).startsWith('localhost') ? 'http' : 'https');
  return `${String(protocol).split(',')[0]}://${String(host).split(',')[0]}`;
}

function toAbsoluteUrl(url, origin) {
  return /^https?:\/\//.test(url) ? url : `${origin}${url}`;
}

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
