// The editor's form sections: template, content, photos, colours, music. Written for non-technical people (plain Vietnamese, big targets).
import { useRef, useState } from 'preact/hooks';
import { TEMPLATES, EVENT_TYPES, BACKGROUND_SWATCHES, ACCENT_SWATCHES, findTemplate } from '../lib/templates.js';
import { uploadImage, uploadAudio } from '../lib/api.js';

export function TemplateSection({ config, onChange }) {
  return (
    <Section number="1" title="Chọn phong cách thiệp">
      <label class="field">Loại thiệp
        <select value={config.type} onChange={(event) => onChange({ type: event.target.value })}>
          {Object.entries(EVENT_TYPES).map(([typeId, eventType]) => <option key={typeId} value={typeId}>{eventType.emoji} {eventType.name}</option>)}
        </select>
      </label>
      <div class="template-grid" role="radiogroup" aria-label="Phong cách">
        {TEMPLATES.map((template) => (
          <button type="button" key={template.id} role="radio" aria-checked={config.template === template.id} class={config.template === template.id ? 'template-card is-selected' : 'template-card'} onClick={() => onChange({ template: template.id, colors: { background: '', accent: '' } })}>
            <span class="template-swatch" data-font={template.font} style={{ background: template.background, color: template.accent }}>Aa</span>
            <span class="template-name">{template.name}</span>
            <span class="template-vibe">{template.vibe}</span>
          </button>
        ))}
      </div>
    </Section>
  );
}

export function ContentSection({ config, onChange }) {
  return (
    <Section number="2" title="Nội dung thiệp">
      <label class="field">Tên người mời *<input value={config.host} maxLength={60} onInput={(event) => onChange({ host: event.target.value })} placeholder="Ví dụ: Bé Bông" /></label>
      <label class="field">Tiêu đề (để trống sẽ tự tạo)<input value={config.title} maxLength={90} onInput={(event) => onChange({ title: event.target.value })} placeholder="Ví dụ: Sinh nhật 5 tuổi của Bông" /></label>
      <div class="field-row">
        <label class="field">Ngày tổ chức *<input type="date" value={config.date} onInput={(event) => onChange({ date: event.target.value })} /></label>
        <label class="field">Giờ<input type="time" value={config.time} onInput={(event) => onChange({ time: event.target.value })} /></label>
      </div>
      <label class="field">Tên địa điểm *<input value={config.place} maxLength={90} onInput={(event) => onChange({ place: event.target.value })} placeholder="Ví dụ: Nhà hàng Hoa Sen" /></label>
      <label class="field">Địa chỉ (dùng để mở Google Maps)<input value={config.address} maxLength={160} onInput={(event) => onChange({ address: event.target.value })} placeholder="Ví dụ: 25 Lê Lợi, Quận 1, TP.HCM" /></label>
      <label class="field">Lời nhắn<textarea rows={3} maxLength={280} value={config.note} placeholder="Ví dụ: Mời cả nhà đến chung vui nhé!" onInput={(event) => onChange({ note: event.target.value })} /></label>
      <label class="field">Số điện thoại để khách xác nhận (tuỳ chọn)<input inputMode="tel" value={config.contact} maxLength={30} onInput={(event) => onChange({ contact: event.target.value })} placeholder="0901234567" /></label>
    </Section>
  );
}

export function PhotoSection({ config, onChange }) {
  const [status, setStatus] = useState('');
  const coverInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  async function uploadCover(event) {
    const file = event.target.files[0];
    if (!file) return;
    await runUpload(async () => {
      const uploaded = await uploadImage(file);
      onChange({ photos: { ...config.photos, cover: uploaded.url } });
    });
    event.target.value = '';
  }

  async function uploadGalleryPhotos(event) {
    const files = [...event.target.files].slice(0, 4 - config.photos.gallery.length);
    await runUpload(async () => {
      const urls = [];
      for (const file of files) urls.push((await uploadImage(file)).url);
      onChange({ photos: { ...config.photos, gallery: [...config.photos.gallery, ...urls] } });
    });
    event.target.value = '';
  }

  async function runUpload(task) {
    setStatus('Đang tải ảnh lên…');
    try {
      await task();
      setStatus('');
    } catch (error) {
      setStatus('⚠️ ' + error.message);
    }
  }

  return (
    <Section number="3" title="Ảnh của bạn">
      <div class="photo-row">
        <div class="photo-slot">
          {config.photos.cover ? <img src={config.photos.cover} alt="Ảnh bìa" /> : <span class="photo-empty">Chưa có ảnh bìa</span>}
        </div>
        <div class="photo-actions">
          <button type="button" class="btn" onClick={() => coverInputRef.current.click()}>{config.photos.cover ? 'Đổi ảnh bìa' : 'Chọn ảnh bìa'}</button>
          {config.photos.cover && <button type="button" class="btn link" onClick={() => onChange({ photos: { ...config.photos, cover: '' } })}>Bỏ ảnh bìa</button>}
          <input ref={coverInputRef} data-testid="cover-input" type="file" accept="image/*" hidden onChange={uploadCover} />
        </div>
      </div>
      <p class="field-label">Ảnh kỷ niệm (tối đa 4, hiện thành một trang riêng)</p>
      <div class="gallery-row">
        {config.photos.gallery.map((photoUrl, index) => (
          <div class="gallery-thumb" key={photoUrl}>
            <img src={photoUrl} alt={`Ảnh kỷ niệm ${index + 1}`} />
            <button type="button" aria-label="Xoá ảnh" onClick={() => onChange({ photos: { ...config.photos, gallery: config.photos.gallery.filter((url) => url !== photoUrl) } })}>×</button>
          </div>
        ))}
        {config.photos.gallery.length < 4 && <button type="button" class="gallery-add" onClick={() => galleryInputRef.current.click()}>+ Thêm ảnh</button>}
        <input ref={galleryInputRef} data-testid="gallery-input" type="file" accept="image/*" multiple hidden onChange={uploadGalleryPhotos} />
      </div>
      {status && <p class="status-line" role="status">{status}</p>}
    </Section>
  );
}

export function ColorSection({ config, onChange }) {
  const template = findTemplate(config.template);
  const background = config.colors.background || template.background;
  const accent = config.colors.accent || template.accent;
  const hasCustomColor = Boolean(config.colors.background || config.colors.accent);
  return (
    <Section number="4" title="Màu sắc">
      <ColorPicker label="Màu nền" value={background} swatches={BACKGROUND_SWATCHES} onPick={(color) => onChange({ colors: { ...config.colors, background: color } })} />
      <ColorPicker label="Màu nhấn (chữ nổi bật, nút)" value={accent} swatches={ACCENT_SWATCHES} onPick={(color) => onChange({ colors: { ...config.colors, accent: color } })} />
      {hasCustomColor && <button type="button" class="btn link" onClick={() => onChange({ colors: { background: '', accent: '' } })}>Dùng lại màu gốc của mẫu</button>}
    </Section>
  );
}

export function MusicSection({ config, onChange }) {
  const [status, setStatus] = useState('');
  const audioInputRef = useRef(null);

  async function uploadMusic(event) {
    const file = event.target.files[0];
    if (!file) return;
    setStatus('Đang tải nhạc lên…');
    try {
      const uploaded = await uploadAudio(file);
      onChange({ music: { mode: 'custom', url: uploaded.url, name: uploaded.name } });
      setStatus('');
    } catch (error) {
      setStatus('⚠️ ' + error.message);
    }
    event.target.value = '';
  }

  return (
    <Section number="5" title="Nhạc nền">
      <div class="choice-row" role="radiogroup" aria-label="Nhạc nền">
        {[['default', 'Nhạc có sẵn'], ['custom', 'Nhạc của tôi'], ['off', 'Không nhạc']].map(([mode, label]) => (
          <button type="button" key={mode} role="radio" aria-checked={config.music.mode === mode} class={config.music.mode === mode ? 'choice is-selected' : 'choice'} onClick={() => selectMode(mode)}>{label}</button>
        ))}
      </div>
      {config.music.mode === 'custom' && (
        <div class="music-upload">
          <button type="button" class="btn" onClick={() => audioInputRef.current.click()}>{config.music.url ? 'Đổi file nhạc' : 'Chọn file nhạc'}</button>
          <span class="music-name">{config.music.url ? `🎵 ${config.music.name}` : 'Nhận mp3, m4a, wav, ogg (tối đa 12MB)'}</span>
          {config.music.url && <audio class="music-preview" controls src={config.music.url} />}
        </div>
      )}
      <input ref={audioInputRef} data-testid="audio-input" type="file" accept="audio/*" hidden onChange={uploadMusic} />
      {status && <p class="status-line" role="status">{status}</p>}
    </Section>
  );

  function selectMode(mode) {
    onChange({ music: { ...config.music, mode } });
    if (mode === 'custom' && !config.music.url) setTimeout(() => audioInputRef.current.click(), 0);
  }
}

// ---------- shared pieces ----------

function ColorPicker({ label, value, swatches, onPick }) {
  const selectedSwatch = swatches.find((swatch) => swatch.hex.toLowerCase() === value.toLowerCase());
  return (
    <div class="color-picker">
      <p class="field-label">{label}: <strong>{selectedSwatch ? selectedSwatch.name : 'Màu tuỳ chọn'}</strong></p>
      <div class="swatch-row">
        {swatches.map((swatch) => (
          <button type="button" key={swatch.hex} class={swatch === selectedSwatch ? 'swatch is-selected' : 'swatch'} style={{ background: swatch.hex }} title={swatch.name} aria-label={`Chọn màu ${swatch.name}`} onClick={() => onPick(swatch.hex)} />
        ))}
        <label class="swatch custom" title="Chọn màu khác">
          <input type="color" value={value} onInput={(event) => onPick(event.target.value)} aria-label={`${label}: màu tuỳ chọn`} />
          <span>+</span>
        </label>
      </div>
    </div>
  );
}

function Section({ number, title, children }) {
  return (
    <section class="editor-section">
      <h2><span class="step-number">{number}</span>{title}</h2>
      {children}
    </section>
  );
}
