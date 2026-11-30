// What a guest opens (/i/<id>), and the live-preview page (/preview) that the editor shows inside its phone and desktop frames.
import { useEffect, useState } from 'preact/hooks';
import { Story } from './Story.jsx';
import { loadInvitation } from '../lib/api.js';
import { buildDefaultConfig, normalizeConfig, buildInvitationTitle } from '../lib/templates.js';

export function GuestPage({ invitationId, isPreview }) {
  const [config, setConfig] = useState(isPreview ? buildDefaultConfig() : null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isPreview) return listenForEditorConfig(setConfig);
    loadInvitation(invitationId)
      .then((loadedConfig) => {
        const normalized = normalizeConfig(loadedConfig);
        document.title = buildInvitationTitle(normalized);
        setConfig(normalized);
      })
      .catch((error) => setErrorMessage(error.message));
    return undefined;
  }, [invitationId]);

  if (errorMessage) return <div class="guest-message"><h1>Rất tiếc 😢</h1><p>{errorMessage}</p><a href="/">Tạo thiệp mới</a></div>;
  if (!config) return <div class="guest-message"><p>Đang mở thiệp…</p></div>;
  return <Story config={config} embed={Boolean(isPreview)} />;
}

// The editor posts its current config into the preview frame; tell it we are ready first.
function listenForEditorConfig(setConfig) {
  const onMessage = (event) => {
    if (event.source !== window.parent || !event.data || event.data.type !== 'preview-config') return;
    setConfig(normalizeConfig(event.data.config));
  };
  window.addEventListener('message', onMessage);
  window.parent.postMessage({ type: 'preview-ready' }, '*');
  return () => window.removeEventListener('message', onMessage);
}
