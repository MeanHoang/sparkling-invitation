// Design lab (dev tool, /lab): every template side by side, as phone and as desktop, so the whole set can be judged at once.
// /lab?slide=2&palette=1&only=phone|tablet|desktop shows slide 2 (0-based) with the 2nd palette of each template.
import { TEMPLATES } from '../lib/templates.js';

const PHONE = { width: 390, height: 780, scale: 0.46 };
const DESKTOP = { width: 1280, height: 720, scale: 0.28 };
const ONLY_PHONE = { width: 390, height: 780, scale: 0.5 };
const ONLY_DESKTOP = { width: 1280, height: 720, scale: 0.3 };
const ONLY_TABLET = { width: 768, height: 1024, scale: 0.36 };

export function Lab() {
  const params = new URLSearchParams(location.search);
  const slide = params.get('slide') || '0';
  const paletteIndex = Number(params.get('palette')) || 0;
  const photo = params.get('photo') || '';
  const gallery = params.get('gallery') || '';
  const only = params.get('only'); // 'phone' or 'desktop': one size per template so a whole set fits on one screen
  const sizes = only === 'phone' ? [ONLY_PHONE] : only === 'desktop' ? [ONLY_DESKTOP] : only === 'tablet' ? [ONLY_TABLET] : [PHONE, DESKTOP];
  return (
    <div class={`lab lab-${only || 'both'}`}>
      {TEMPLATES.map((template) => {
        const query = new URLSearchParams({ template: template.id, palette: template.palettes[paletteIndex % 4].id, slide, photo, gallery }).toString();
        return (
          <section class="lab-row" key={template.id}>
            <h2>{template.name} · {template.palettes[paletteIndex % 4].name}</h2>
            <div class="lab-frames">
              {sizes.map((size) => (
                <div class="lab-frame" key={size.width} style={{ width: `${size.width * size.scale}px`, height: `${size.height * size.scale}px` }}>
                  <iframe src={`/preview?${query}`} title={`${template.name} ${size.width}`} style={{ width: `${size.width}px`, height: `${size.height}px`, transform: `scale(${size.scale})` }} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
