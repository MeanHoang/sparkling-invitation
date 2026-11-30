// Invitation builder page: a form on the left, a live phone + desktop preview on the right, one button to save and get a link.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { buildDefaultConfig, buildDisplayConfig, normalizeConfig } from '../lib/templates.js';
import { saveInvitation, loadInvitation } from '../lib/api.js';
import { isGoogleMapsUrl } from '../lib/mapsLink.js';
import { StatsPage } from './StatsPage.jsx';
import { PreviewPanel } from './PreviewPanel.jsx';
import { TemplateSection, PaletteSection, ContentSection, PhotoSection, MusicSection, AutoplaySection } from './EditorSections.jsx';
import { loadEditorFonts } from '../lib/fonts.js';

const DRAFT_KEY = 'sparkling:draft';
const SAVES_KEY = 'sparkling:saves';

export function Editor() {
  const [config, setConfig] = useState(loadDraftOrDefault);
  const [savedInvitation, setSavedInvitation] = useState(null); // { id, editKey } of the last save
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' });
  const [hasCopied, setHasCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('edit'); // 'edit' | 'stats'

  useEffect(() => { loadEditorFonts(); loadInvitationForEditing(setConfig, setSavedInvitation); }, []);
  useEffect(() => { localStorage.setItem(DRAFT_KEY, JSON.stringify(config)); }, [config]);

  function updateConfig(changes) {
    setConfig((current) => ({ ...current, ...changes }));
    setHasCopied(false);
  }

  function startNewInvitation() {
    localStorage.removeItem(DRAFT_KEY);
    setConfig(buildDefaultConfig());
    setSavedInvitation(null);
    setSaveState({ status: 'idle', message: '' });
    setHasCopied(false);
  }

  async function saveAndGetLink() {
    if (config.mapsUrl.trim() && !isGoogleMapsUrl(config.mapsUrl.trim())) {
      setSaveState({ status: 'error', message: 'Link Google Maps chưa đúng. Hãy dán lại link từ Google Maps hoặc xoá ô đó đi.' });
      return;
    }
    const missingFields = listMissingRequiredFields(config);
    if (missingFields.length) {
      setSaveState({ status: 'error', message: `Bạn còn thiếu: ${missingFields.join(', ')}.` });
      return;
    }
    setSaveState({ status: 'saving', message: 'Đang lưu…' });
    try {
      const result = await saveInvitation(config, savedInvitation);
      rememberEditKey(result);
      setSavedInvitation(result);
      setSaveState({ status: 'saved', message: '' });
    } catch (error) {
      setSaveState({ status: 'error', message: error.message });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(buildInvitationUrl(savedInvitation.id));
      setHasCopied(true);
    } catch (error) {
      setSaveState({ status: 'error', message: 'Không sao chép được, hãy bấm giữ vào link để chép.' });
    }
  }

  const previewConfig = useMemo(() => buildDisplayConfig(config), [config]);
  const invitationUrl = savedInvitation ? buildInvitationUrl(savedInvitation.id) : '';
  return (
    <div class="editor-page">
      <header class="editor-header">
        <div class="header-row"><h1>Tạo thiệp mời</h1><button type="button" class="btn small" onClick={startNewInvitation}>Làm thiệp mới</button></div>
        <p>Chọn phong cách, điền thông tin, xem trước ngay bên cạnh rồi lưu để lấy link gửi bạn bè.</p>
        <div class="page-tabs" role="tablist">
          {[['edit', 'Soạn thiệp'], ['stats', 'Thống kê']].map(([tab, label]) => (
            <button type="button" key={tab} role="tab" aria-selected={activeTab === tab} class={activeTab === tab ? 'tab is-active' : 'tab'} onClick={() => setActiveTab(tab)}>{label}</button>
          ))}
        </div>
      </header>
      {activeTab === 'stats' ? <StatsPage invitation={savedInvitation} /> : (
      <div class="editor-layout">
        <form class="editor-form" onSubmit={(event) => event.preventDefault()}>
          <TemplateSection config={config} onChange={updateConfig} />
          <PaletteSection config={config} onChange={updateConfig} />
          <ContentSection config={config} onChange={updateConfig} />
          <PhotoSection config={config} onChange={updateConfig} />
          <MusicSection config={config} onChange={updateConfig} />
          <AutoplaySection config={config} onChange={updateConfig} />
          <div class="save-bar">
            <button type="button" class="btn primary big" disabled={saveState.status === 'saving'} onClick={saveAndGetLink}>
              {savedInvitation ? 'Lưu thay đổi' : 'Lưu & lấy link thiệp'}
            </button>
            {saveState.message && <p class="status-line" role="status">{saveState.message}</p>}
            {savedInvitation && (
              <div class="share-box" data-testid="share-box">
                <p class="share-title">Thiệp đã sẵn sàng. Link của bạn:</p>
                <input class="share-link" readOnly value={invitationUrl} onFocus={(event) => event.target.select()} aria-label="Link thiệp" />
                <div class="share-actions">
                  <button type="button" class="btn" onClick={copyLink}>{hasCopied ? 'Đã sao chép ✓' : 'Sao chép link'}</button>
                  <a class="btn solid" href={invitationUrl} target="_blank" rel="noopener">Mở thiệp</a>
                </div>
                <p class="hint">Sửa tiếp rồi bấm "Lưu thay đổi" — link vẫn giữ nguyên.</p>
              </div>
            )}
          </div>
        </form>
        <PreviewPanel config={previewConfig} />
      </div>
      )}
    </div>
  );
}

// ---------- helpers ----------

function listMissingRequiredFields(config) {
  const missing = [];
  if (!config.host.trim()) missing.push('tên người mời');
  if (!config.date) missing.push('ngày tổ chức');
  if (!config.place.trim()) missing.push('tên địa điểm');
  return missing;
}

function loadDraftOrDefault() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (draft) return normalizeConfig(draft);
  } catch (error) {
    // Corrupt draft: start fresh.
  }
  return buildDefaultConfig();
}

// /?edit=<id> reopens a saved invitation, but only on the browser that holds its edit key.
async function loadInvitationForEditing(setConfig, setSavedInvitation) {
  const editId = new URLSearchParams(location.search).get('edit');
  if (!editId) return;
  const editKey = readSavedKeys()[editId];
  try {
    setConfig(normalizeConfig(await loadInvitation(editId)));
    if (editKey) setSavedInvitation({ id: editId, editKey });
  } catch (error) {
    // Unknown id: keep the current draft.
  }
}

function rememberEditKey(result) {
  const saves = readSavedKeys();
  saves[result.id] = result.editKey;
  localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
}

function readSavedKeys() {
  try {
    return JSON.parse(localStorage.getItem(SAVES_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function buildInvitationUrl(id) {
  return `${location.origin}/i/${id}`;
}
