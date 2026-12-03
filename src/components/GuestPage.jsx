// What a guest opens (/i/<id>), and the live-preview page (/preview) that the editor shows inside its phone and desktop frames.
import { useEffect, useState } from 'preact/hooks';
import { Story } from './Story.jsx';
import { loadInvitation, countOncePerVisit } from '../lib/api.js';
import { buildDefaultConfig, buildDisplayConfig, normalizeConfig, buildInvitationTitle } from '../lib/templates.js';

export function GuestPage({ invitationId, isPreview }) {
  const sampleOptions = isPreview ? readSampleOptionsFromUrl() : null;
  const [config, setConfig] = useState(isPreview ? buildInitialPreviewConfig(sampleOptions) : null);
  const [errorMessage, setErrorMessage] = useState('');
  const [replayCount, setReplayCount] = useState(0); // editor preview: a new count restarts the invitation at the sealed envelope

  useEffect(() => {
    if (!isPreview) return undefined;
    const onReplayMessage = (event) => {
      if (event.source === window.parent && event.data && event.data.type === 'preview-replay-envelope') setReplayCount((count) => count + 1);
    };
    window.addEventListener('message', onReplayMessage);
    return () => window.removeEventListener('message', onReplayMessage);
  }, [isPreview]);

  useEffect(() => {
    if (sampleOptions) return undefined; // design lab: the URL decides the content, no editor involved
    if (isPreview) return listenForEditorConfig(setConfig);
    loadInvitation(invitationId)
      .then((loadedConfig) => {
        countOncePerVisit(invitationId, 'view');
        const normalized = normalizeConfig(loadedConfig);
        document.title = normalized.shareTitle || buildInvitationTitle(normalized);
        document.documentElement.lang = normalized.language;
        setConfig(normalized);
      })
      .catch((error) => setErrorMessage(error.message));
    return undefined;
  }, [invitationId]);

  if (errorMessage) return <div class="guest-message"><h1>Rất tiếc 😢</h1><p>{errorMessage}</p><a href="/">Tạo thiệp mới</a></div>;
  if (!config) return <div class="guest-message"><p>Đang mở thiệp…</p></div>;
  return <Story key={replayCount} config={config} embed={Boolean(isPreview)} showEnvelope={!sampleOptions} initialSlide={sampleOptions ? sampleOptions.slide : 0} invitationId={invitationId || ''} />;
}

// The editor posts its current config into the preview frame; tell it we are ready first.
function listenForEditorConfig(setConfig) {
  const onMessage = (event) => {
    if (event.source !== window.parent || !event.data || event.data.type !== 'preview-config') return;
    setConfig(normalizeConfig(event.data.config));
  };
  // Keys pressed inside this frame never reach the editor, so pass Esc up (it closes the full-screen preview).
  const onKeyDown = (event) => {
    if (event.key === 'Escape') window.parent.postMessage({ type: 'preview-escape' }, '*');
  };
  window.addEventListener('message', onMessage);
  window.addEventListener('keydown', onKeyDown);
  window.parent.postMessage({ type: 'preview-ready' }, '*');
  return () => {
    window.removeEventListener('message', onMessage);
    window.removeEventListener('keydown', onKeyDown);
  };
}

// ---------- design lab (/lab) support ----------

// /preview?template=sweet&palette=pink&slide=2&photo=/uploads/a.jpg&gallery=/uploads/b.jpg,/uploads/c.jpg renders a full sample.
function readSampleOptionsFromUrl() {
  const params = new URLSearchParams(location.search);
  if (!params.get('template')) return null;
  return {
    template: params.get('template'),
    palette: params.get('palette') || '',
    slide: Number(params.get('slide')) || 0,
    photo: params.get('photo') || '',
    gallery: (params.get('gallery') || '').split(',').filter(Boolean),
  };
}

function buildInitialPreviewConfig(sampleOptions) {
  if (!sampleOptions) return buildDefaultConfig();
  return buildDisplayConfig({
    ...buildDefaultConfig(),
    template: sampleOptions.template,
    palette: sampleOptions.palette,
    title: 'Sinh nhật của Bông',
    birthDate: '2014-05-10',
    date: '2026-12-20',
    time: '17:30',
    place: 'Nhà hàng Hoa Sen',
    address: '25 Lê Lợi, Quận 1, TP.HCM',
    note: 'Bé Bông rất mong có cô chú và các bạn đến chung vui!',
    contact: '0912345678',
    photos: { cover: sampleOptions.photo, gallery: sampleOptions.gallery },
    music: { mode: 'off', url: '', name: '' },
  });
}

