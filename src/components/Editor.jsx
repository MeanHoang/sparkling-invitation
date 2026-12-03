// The management app. Home = the list of invitations. Click one (or add a new one) to go inside it: tabs "Soạn thiệp" and "Thống kê".
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { buildDefaultConfig, buildDisplayConfig, normalizeConfig } from '../lib/templates.js';
import { saveInvitation, loadInvitation } from '../lib/api.js';
import { isGoogleMapsUrl } from '../lib/mapsLink.js';
import { isValidSlug } from '../lib/slug.js';
import { StatsPage } from './StatsPage.jsx';
import { InvitationList } from './InvitationList.jsx';
import { PreviewPanel } from './PreviewPanel.jsx';
import { TemplateSection, PaletteSection, LanguageSection, ContentSection, PhotoSection, ShareSection, MusicSection, AutoplaySection } from './EditorSections.jsx';
import { loadEditorFonts } from '../lib/fonts.js';

const SAVES_KEY = 'sparkling:saves';

export function Editor() {
  const [view, setView] = useState('list'); // 'list' = home, 'detail' = inside one invitation
  const [detailTab, setDetailTab] = useState('design'); // 'design' | 'content' | 'stats'
  const [config, setConfig] = useState(buildDefaultConfig);
  const [linkName, setLinkName] = useState(''); // the part after /i/ ; '' = keep the random one
  const [savedInvitation, setSavedInvitation] = useState(null); // { id, editKey } once the invitation exists
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' });
  const [hasCopied, setHasCopied] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isAskingToLeave, setIsAskingToLeave] = useState(false);
  const detailHeaderRef = useRef(null);

  useEffect(() => { loadEditorFonts(); openInvitationFromUrl(); }, []);

  // The invitation header stays pinned while scrolling; the preview column pins right below it, so it needs the header's real height.
  useEffect(() => {
    const header = detailHeaderRef.current;
    if (view !== 'detail' || !header) return undefined;
    const publishHeight = () => document.documentElement.style.setProperty('--pinned-header-height', `${header.offsetHeight}px`);
    publishHeight();
    const observer = new ResizeObserver(publishHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty('--pinned-header-height');
    };
  }, [view]);

  function updateConfig(changes) {
    setConfig((current) => ({ ...current, ...changes }));
    setHasCopied(false);
    setHasUnsavedChanges(true);
  }

  function updateLinkName(value) {
    setLinkName(value);
    setHasCopied(false);
    setHasUnsavedChanges(true);
  }

  // ---------- moving between the list and one invitation ----------

  function createNewInvitation() {
    setConfig(buildDefaultConfig());
    enterInvitation(null, 'content');
  }

  async function openInvitation(row, tab) {
    try {
      const loadedConfig = await loadInvitation(row.id);
      const record = { id: row.id, editKey: row.editKey };
      rememberEditKey(record);
      setConfig(normalizeConfig(loadedConfig));
      enterInvitation(record, tab);
    } catch (error) {
      setSaveState({ status: 'error', message: error.message });
    }
  }

  async function openInvitationFromUrl() {
    const editId = new URLSearchParams(location.search).get('edit');
    const editKey = editId ? readSavedKeys()[editId] : '';
    if (editId && editKey) await openInvitation({ id: editId, editKey }, 'content');
  }

  function enterInvitation(record, tab) {
    setSavedInvitation(record);
    setLinkName(record ? record.id : '');
    setSaveState({ status: 'idle', message: '' });
    setHasCopied(false);
    setHasUnsavedChanges(false);
    setIsAskingToLeave(false);
    setDetailTab(tab);
    setView('detail');
  }

  function goBackToList() {
    if (hasUnsavedChanges && !isAskingToLeave) {
      setIsAskingToLeave(true);
      return;
    }
    setIsAskingToLeave(false);
    setView('list');
  }

  // ---------- saving ----------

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
    if (linkName && !isValidSlug(linkName)) {
      setSaveState({ status: 'error', message: 'Tên link cần 3 đến 40 ký tự: chữ không dấu, số, dấu gạch ngang ở giữa.' });
      return;
    }
    setSaveState({ status: 'saving', message: 'Đang lưu…' });
    try {
      const result = await saveInvitation(config, savedInvitation, linkName);
      rememberEditKey(result);
      setSavedInvitation(result);
      setLinkName(result.id);
      setHasUnsavedChanges(false);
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

  if (view === 'list') {
    return (
      <div class="editor-page">
        <header class="editor-header">
          <div class="header-row"><h1>Thiệp của tôi</h1></div>
          <p>Bấm vào một thiệp để sửa hoặc xem thống kê, hoặc tạo thiệp mới.</p>
        </header>
        <InvitationList onCreate={createNewInvitation} onOpen={(row, tab) => openInvitation(row, tab === 'edit' ? 'content' : tab)} />
      </div>
    );
  }

  return (
    <div class="editor-page">
      <header class="editor-header is-pinned" ref={detailHeaderRef}>
        <div class="header-row">
          <div class="title-block">
            <button type="button" class="back-link" onClick={goBackToList}>← Danh sách thiệp</button>
            <h1>{config.title.trim() ? config.title : 'Thiệp mới'}</h1>
          </div>
          {detailTab !== 'stats' && (
            <div class="header-actions">
              <button type="button" class="btn primary" disabled={saveState.status === 'saving' || (Boolean(savedInvitation) && !hasUnsavedChanges)} onClick={saveAndGetLink}>
                {saveState.status === 'saving' ? 'Đang lưu…' : savedInvitation ? (hasUnsavedChanges ? 'Lưu thay đổi' : 'Đã lưu ✓') : 'Lưu & lấy link'}
              </button>
              {saveState.status === 'error' && <p class="status-line save-error" role="alert">{saveState.message}</p>}
            </div>
          )}
        </div>
        {isAskingToLeave && (
          <div class="leave-bar" role="alert">
            <span>Bạn có thay đổi chưa lưu.</span>
            <button type="button" class="btn small" onClick={() => setIsAskingToLeave(false)}>Ở lại</button>
            <button type="button" class="btn small solid" onClick={goBackToList}>Thoát, không lưu</button>
          </div>
        )}
        <div class="page-tabs" role="tablist">
          {[['content', 'Nội dung'], ['design', 'Thiết kế']].map(([tab, label]) => (
            <button type="button" key={tab} role="tab" aria-selected={detailTab === tab} class={detailTab === tab ? 'tab is-active' : 'tab'} onClick={() => setDetailTab(tab)}>{label}</button>
          ))}
          <button type="button" role="tab" aria-selected={detailTab === 'stats'} class={detailTab === 'stats' ? 'tab is-active' : 'tab'} disabled={!savedInvitation} title={savedInvitation ? '' : 'Lưu thiệp trước để xem thống kê'} onClick={() => setDetailTab('stats')}>Thống kê</button>
        </div>
      </header>
      {detailTab === 'stats' && savedInvitation && <StatsPage invitation={savedInvitation} />}
      {detailTab !== 'stats' && (
      <div class="editor-layout">
        <form class="editor-form" onSubmit={(event) => event.preventDefault()}>
          {detailTab === 'content' && (
            <>
              <LanguageSection config={config} onChange={updateConfig} />
              <ContentSection config={config} onChange={updateConfig} />
              <PhotoSection config={config} onChange={updateConfig} />
              <ShareSection config={config} onChange={updateConfig} linkName={linkName} onLinkNameChange={updateLinkName} />
            </>
          )}
          {detailTab === 'design' && (
            <>
              <TemplateSection config={config} onChange={updateConfig} />
              <PaletteSection config={config} onChange={updateConfig} />
              <MusicSection config={config} onChange={updateConfig} />
              <AutoplaySection config={config} onChange={updateConfig} />
            </>
          )}
        </form>
        <div class="preview-column">
          <PreviewPanel config={previewConfig} toolbarExtra={savedInvitation && (
            <div class="share-row" data-testid="share-box">
              <input class="share-link" readOnly value={invitationUrl} onFocus={(event) => event.target.select()} aria-label="Link thiệp" />
              <button type="button" class="btn" onClick={copyLink}>{hasCopied ? 'Đã chép ✓' : 'Sao chép'}</button>
              <a class="btn solid" href={invitationUrl} target="_blank" rel="noopener">Mở thiệp</a>
            </div>
          )} />
        </div>
      </div>
      )}
    </div>
  );
}

// ---------- helpers ----------

function listMissingRequiredFields(config) {
  const missing = [];
  if (!config.title.trim()) missing.push('tiêu đề thiệp');
  if (!config.date) missing.push('ngày tổ chức');
  if (!config.place.trim()) missing.push('tên địa điểm');
  return missing;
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
