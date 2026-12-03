// The editor's form sections: style, palette, content, photos, music. Written for non-technical people (plain Vietnamese, big targets).
import { useRef, useState } from 'preact/hooks';
import { BadgeIcon } from './BadgeIcon.jsx';
import { normalizeTitleBreaks } from '../lib/titleLines.js';
import { TEMPLATES, BADGE_OPTIONS, BADGE_COLORS, findTemplate, findPalette } from '../lib/templates.js';
import { LANGUAGES } from '../lib/i18n.js';
import { uploadImage, uploadAudio } from '../lib/api.js';
import { Icon } from './Icon.jsx';
import { isGoogleMapsUrl } from '../lib/mapsLink.js';
import { toSlug, isValidSlug } from '../lib/slug.js';
import { buildInvitationTitle } from '../lib/templates.js';
import { AUTOPLAY_SPEEDS, getSlideSeconds } from '../lib/autoplay.js';

export function TemplateSection({ config, onChange }) {
  return (
    <Section number="1" title="Chọn phong cách">
      <div class="template-grid" role="radiogroup" aria-label="Phong cách">
        {TEMPLATES.map((template) => {
          const palette = template.palettes[0];
          return (
            <button type="button" key={template.id} role="radio" aria-checked={config.template === template.id} class={config.template === template.id ? 'template-card is-selected' : 'template-card'} onClick={() => onChange({ template: template.id, palette: template.palettes[0].id, colors: { background: '', accent: '' } })}>
              <span class="template-mini" data-template={template.id} style={{ '--bg': palette.bg, '--ink': palette.ink, '--accent': palette.accent, '--accent2': palette.accent2 }}>
                <span class="mini-title">Aa</span>
                <span class="mini-rule" />
                <span class="mini-dots"><i /><i /></span>
              </span>
              <span class="template-name">{template.name}</span>
              <span class="template-vibe">{template.vibe}</span>
            </button>
          );
        })}
      </div>
    </Section>
  );
}

export function LanguageSection({ config, onChange }) {
  return (
    <Section number="1" title="Ngôn ngữ thiệp">
      <div class="choice-row" role="radiogroup" aria-label="Ngôn ngữ của thiệp">
        {LANGUAGES.map((language) => (
          <button type="button" key={language.id} role="radio" aria-checked={config.language === language.id} class={config.language === language.id ? 'choice is-selected' : 'choice'} onClick={() => onChange({ language: language.id })}>{language.name}</button>
        ))}
      </div>
    </Section>
  );
}

export function PaletteSection({ config, onChange }) {
  const template = findTemplate(config.template);
  const selectedPalette = findPalette(template, config.palette);
  const hasCustomColor = Boolean(config.colors.background || config.colors.accent);
  return (
    <Section number="2" title="Bảng màu">
      <div class="palette-grid" role="radiogroup" aria-label="Bảng màu">
        {template.palettes.map((palette) => (
          <button type="button" key={palette.id} role="radio" aria-checked={selectedPalette.id === palette.id && !hasCustomColor} class={selectedPalette.id === palette.id && !hasCustomColor ? 'palette-card is-selected' : 'palette-card'} onClick={() => onChange({ palette: palette.id, colors: { background: '', accent: '' } })}>
            <span class="palette-strip">
              {[palette.bg, palette.accent, palette.accent2, palette.ink].map((color, index) => <i key={index} style={{ background: color }} />)}
            </span>
            <span class="palette-name">{palette.name}</span>
          </button>
        ))}
      </div>
      <details class="custom-colors" open={hasCustomColor}>
        <summary>Tự chọn màu</summary>
        <div class="custom-row">
          <label>Màu nền<input type="color" value={config.colors.background || selectedPalette.bg} onInput={(event) => onChange({ colors: { ...config.colors, background: event.target.value } })} /></label>
          <label>Màu nhấn<input type="color" value={config.colors.accent || selectedPalette.accent} onInput={(event) => onChange({ colors: { ...config.colors, accent: event.target.value } })} /></label>
          {hasCustomColor && <button type="button" class="btn link" onClick={() => onChange({ colors: { background: '', accent: '' } })}>Về màu gốc</button>}
        </div>
      </details>
    </Section>
  );
}

export function ContentSection({ config, onChange }) {
  const mapsLinkProblem = Boolean(config.mapsUrl && !isGoogleMapsUrl(config.mapsUrl.trim()));
  return (
    <Section number="2" title="Nội dung thiệp">
      <label class="field">Tiêu đề thiệp *<textarea rows={2} value={config.title} maxLength={90} onInput={(event) => onChange({ title: event.target.value })} onBlur={(event) => onChange({ title: normalizeTitleBreaks(event.target.value) })} placeholder="Ví dụ: Sinh nhật của Bông" /><small class="hint">Muốn xuống dòng: nhấn Enter, hoặc gõ \n (hay /n) giữa các chữ. Mọi chữ trong tiêu đề dùng cùng một kiểu chữ và màu.</small></label>
      <label class="field">Ngày sinh (tuỳ chọn, tự tính tuổi hiển thị trên thiệp)<input type="date" value={config.birthDate} onInput={(event) => onChange({ birthDate: event.target.value })} /></label>
      {config.template === 'sweet' && (
        <div class="field">
          <span class="field-label">Biểu tượng trên huy hiệu ảnh</span>
          <div class="badge-options" role="radiogroup" aria-label="Biểu tượng huy hiệu">
            {BADGE_OPTIONS.map((option) => (
              <button type="button" key={option.id} role="radio" aria-checked={config.badge === option.id} class={config.badge === option.id ? 'badge-option is-selected' : 'badge-option'} onClick={() => onChange({ badge: option.id })}>
                <span class="badge-option-icon">{option.id === 'age' ? <b>12</b> : <BadgeIcon kind={option.id} />}</span>{option.name}
              </button>
            ))}
          </div>
          <span class="field-label">Màu huy hiệu</span>
          <div class="badge-colors" role="radiogroup" aria-label="Màu huy hiệu">
            <button type="button" role="radio" aria-checked={!config.badgeColor} class={!config.badgeColor ? 'badge-swatch is-selected' : 'badge-swatch'} style={{ '--sw': findPalette(findTemplate(config.template), config.palette).accent2 }} title="Theo bảng màu" onClick={() => onChange({ badgeColor: '' })}><span>Tự động</span></button>
            {BADGE_COLORS.map((swatch) => (
              <button type="button" key={swatch.color} role="radio" aria-checked={config.badgeColor === swatch.color} class={config.badgeColor === swatch.color ? 'badge-swatch is-selected' : 'badge-swatch'} style={{ '--sw': swatch.color }} title={swatch.name} aria-label={swatch.name} onClick={() => onChange({ badgeColor: swatch.color })} />
            ))}
            <input type="color" class="badge-color-input" value={config.badgeColor || '#f6a91b'} aria-label="Chọn màu khác" title="Chọn màu khác" onInput={(event) => onChange({ badgeColor: event.target.value })} />
          </div>
          {config.badge === 'age' && !config.birthDate && <p class="hint">Chọn "Số tuổi" thì nhớ nhập ngày sinh ở trên, chưa có thì thiệp tạm hiện bánh kem.</p>}
        </div>
      )}
      {config.template === 'sweet' && (
        <div class="field-row">
          <label class="field">Thân mời ai (thẻ mở thiệp)<input value={config.inviteTo} maxLength={60} onInput={(event) => onChange({ inviteTo: event.target.value })} placeholder="Mọi người" /></label>
          <label class="field">Lời nhắn dưới tên<input value={config.inviteLine} maxLength={90} onInput={(event) => onChange({ inviteLine: event.target.value })} placeholder="Đến chung vui cùng nhé!" /></label>
        </div>
      )}
      <div class="field-row">
        <label class="field">Ngày tổ chức *<input type="date" value={config.date} onInput={(event) => onChange({ date: event.target.value })} /></label>
        <label class="field">Giờ<input type="time" value={config.time} onInput={(event) => onChange({ time: event.target.value })} /></label>
      </div>
      <label class="field">Tên địa điểm *<input value={config.place} maxLength={90} onInput={(event) => onChange({ place: event.target.value })} placeholder="Ví dụ: Nhà hàng Hoa Sen" /></label>
      <label class="field">Link Google Maps (nên có)<input type="url" inputMode="url" value={config.mapsUrl} maxLength={500} onInput={(event) => onChange({ mapsUrl: event.target.value })} placeholder="Dán link từ Google Maps" /></label>
      {mapsLinkProblem
        ? <p class="field-warning" role="alert">Link này chưa phải link Google Maps. Hãy dán link bắt đầu bằng maps.app.goo.gl hoặc google.com/maps.</p>
        : <p class="hint">Mở Google Maps, chọn địa điểm, bấm Chia sẻ, Sao chép liên kết rồi dán vào đây. Khách bấm "Mở bản đồ" sẽ tới đúng chỗ đó.</p>}
      <label class="field">Địa chỉ hiển thị (tuỳ chọn)<input value={config.address} maxLength={160} onInput={(event) => onChange({ address: event.target.value })} placeholder="Ví dụ: 25 Lê Lợi, Quận 1, TP.HCM" /></label>
      <label class="field">Lời nhắn<textarea rows={3} maxLength={280} value={config.note} placeholder="Ví dụ: Mời cả nhà đến chung vui nhé!" onInput={(event) => onChange({ note: event.target.value })} /></label>
      <label class="field">Số điện thoại để khách xác nhận (tuỳ chọn)<input inputMode="tel" value={config.contact} maxLength={30} onInput={(event) => onChange({ contact: event.target.value })} placeholder="Ví dụ: 0901234567" /></label>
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
      setStatus('Lỗi: ' + error.message);
    }
  }

  return (
    <Section number="3" title="Ảnh của bạn">
      <div class="photo-row">
        <div class="photo-slot">
          {config.photos.cover ? <img src={config.photos.cover} alt="Ảnh bìa" /> : <span class="photo-empty">Ảnh bìa</span>}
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
        {config.photos.gallery.length < 4 && <button type="button" class="gallery-add" onClick={() => galleryInputRef.current.click()}><Icon name="plus" size={18} />Thêm ảnh</button>}
        <input ref={galleryInputRef} data-testid="gallery-input" type="file" accept="image/*" multiple hidden onChange={uploadGalleryPhotos} />
      </div>
      {status && <p class="status-line" role="status">{status}</p>}
    </Section>
  );
}

// The link and how it looks when pasted into Messenger / Zalo (they show a picture, a title and one line of text).
export function ShareSection({ config, onChange, linkName, onLinkNameChange }) {
  const [status, setStatus] = useState('');
  const imageInputRef = useRef(null);
  const previewImage = config.shareImage || config.photos.cover;
  const previewTitle = config.shareTitle || buildInvitationTitle(config) || 'Thiệp mời';
  const previewText = config.shareDescription || [config.time, config.date && config.date.split('-').reverse().join('/'), config.place].filter(Boolean).join(' · ');
  const linkProblem = Boolean(linkName) && !isValidSlug(linkName);

  async function uploadShareImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    setStatus('Đang tải ảnh lên…');
    try {
      onChange({ shareImage: (await uploadImage(file)).url });
      setStatus('');
    } catch (error) {
      setStatus('Lỗi: ' + error.message);
    }
    event.target.value = '';
  }

  return (
    <Section number="4" title="Link và hình hiện khi gửi">
      <label class="field">Tên link (tuỳ chọn)
        <span class="link-input"><span class="link-prefix">{location.host}/i/</span><input value={linkName} maxLength={40} onInput={(event) => onLinkNameChange(toSlug(event.target.value))} placeholder="sinh-nhat-bong" /></span>
      </label>
      {linkProblem
        ? <p class="field-warning" role="alert">Tên link cần 3 đến 40 ký tự: chữ không dấu, số, dấu gạch ngang ở giữa.</p>
        : <p class="hint">Gõ tên dễ nhớ như "sinh-nhat-bong". Nếu thiệp đã gửi đi mà đổi tên link, link cũ sẽ không mở được nữa.</p>}
      <label class="field">Tiêu đề trang và khi gửi<input value={config.shareTitle} maxLength={70} onInput={(event) => onChange({ shareTitle: event.target.value })} placeholder={buildInvitationTitle(config) || 'Thiệp mời sinh nhật của Bông'} /></label>
      <label class="field">Dòng chữ dưới tiêu đề<textarea rows={2} maxLength={160} value={config.shareDescription} onInput={(event) => onChange({ shareDescription: event.target.value })} placeholder="Ví dụ: Mời bạn đến chung vui lúc 18:00 ngày 25/12 nhé!" /></label>
      <div class="photo-row">
        <div class="photo-slot">{previewImage ? <img src={previewImage} alt="Ảnh khi gửi" /> : <span class="photo-empty">Ảnh gửi</span>}</div>
        <div class="photo-actions">
          <button type="button" class="btn" onClick={() => imageInputRef.current.click()}>{config.shareImage ? 'Đổi ảnh khi gửi' : 'Chọn ảnh riêng'}</button>
          {config.shareImage && <button type="button" class="btn link" onClick={() => onChange({ shareImage: '' })}>Dùng ảnh bìa</button>}
          <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={uploadShareImage} />
        </div>
      </div>
      {status && <p class="status-line" role="status">{status}</p>}
      <p class="field-label">Xem trước khi dán vào Messenger / Zalo</p>
      <div class="share-preview" aria-hidden="true">
        {previewImage ? <img src={previewImage} alt="" /> : <div class="share-preview-empty" />}
        <div class="share-preview-text"><small>{location.host}</small><b>{previewTitle}</b><span>{previewText}</span></div>
      </div>
      <p class="hint">Ảnh nên là ảnh ngang hoặc vuông, có người ở giữa. App sẽ cắt gọn vào khung. Tiêu đề này cũng hiện trên tab trình duyệt. Sau khi sửa chữ hoặc ảnh, link đã gửi có thể vài giờ sau mới hiện bản mới.</p>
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
      setStatus('Lỗi: ' + error.message);
    }
    event.target.value = '';
  }

  const isMusicOn = config.music.mode === 'custom';
  return (
    <Section number="3" title="Nhạc nền">
      <label class="check-row">
        <input type="checkbox" checked={isMusicOn} onChange={(event) => toggleMusic(event.target.checked)} />
        <span>Bật nhạc nền <small>Nhạc tự chạy khi khách mở thiệp và tự lặp lại khi hết bài</small></span>
      </label>
      {isMusicOn && (
        <div class="music-upload">
          <button type="button" class="btn" onClick={() => audioInputRef.current.click()}>{config.music.url ? 'Đổi file nhạc' : 'Chọn file nhạc'}</button>
          <span class="music-name">{config.music.url ? config.music.name : 'Nhận mp3, m4a, wav, ogg (tối đa 12MB). Chưa chọn file thì thiệp không có nhạc.'}</span>
          {config.music.url && <audio class="music-preview" controls loop src={config.music.url} />}
        </div>
      )}
      <input ref={audioInputRef} data-testid="audio-input" type="file" accept="audio/*" hidden onChange={uploadMusic} />
      {status && <p class="status-line" role="status">{status}</p>}
    </Section>
  );

  function toggleMusic(isChecked) {
    onChange({ music: { ...config.music, mode: isChecked ? 'custom' : 'off' } });
    if (isChecked && !config.music.url) setTimeout(() => audioInputRef.current.click(), 0);
  }
}

export function AutoplaySection({ config, onChange }) {
  const { enabled, speed } = config.autoplay;
  return (
    <Section number="4" title="Cách xem thiệp">
      <label class="check-row">
        <input type="checkbox" checked={enabled} onChange={(event) => onChange({ autoplay: { enabled: event.target.checked, speed } })} />
        <span>Tự chạy <small>Thiệp tự chuyển trang, khách không cần lăn chuột hay vuốt (bỏ chọn thì khách tự lăn / vuốt)</small></span>
      </label>
      {enabled && (
        <>
          <p class="hint">Tốc độ (số càng lớn càng nhanh). Mỗi trang dừng khoảng {getSlideSeconds(speed).toFixed(1).replace('.0', '')} giây, đến trang cuối thì dừng.</p>
          <div class="choice-row" role="radiogroup" aria-label="Tốc độ tự chạy">
            {AUTOPLAY_SPEEDS.map((value) => (
              <button type="button" key={value} role="radio" aria-checked={speed === value} class={speed === value ? 'choice is-selected' : 'choice'} onClick={() => onChange({ autoplay: { enabled, speed: value } })}>{value}×</button>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

// ---------- shared pieces ----------

function Section({ number, title, children }) {
  return (
    <section class="editor-section">
      <h2><span class="step-number">{number}</span>{title}</h2>
      {children}
    </section>
  );
}
