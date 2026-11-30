// Live preview of the invitation on a desktop screen and a phone screen, side by side (or one at a time).
import { useEffect, useRef, useState } from 'preact/hooks';

const DESKTOP_SIZE = { width: 1280, height: 720 };
const PHONE_SIZE = { width: 390, height: 780 };

export function PreviewPanel({ config }) {
  const [viewMode, setViewMode] = useState('both');
  return (
    <section class="preview-panel" aria-label="Xem trước thiệp">
      <div class="preview-tabs" role="tablist">
        {[['both', 'Cả hai'], ['desktop', 'Máy tính'], ['phone', 'Điện thoại']].map(([mode, label]) => (
          <button type="button" key={mode} role="tab" aria-selected={viewMode === mode} class={viewMode === mode ? 'tab is-active' : 'tab'} onClick={() => setViewMode(mode)}>{label}</button>
        ))}
      </div>
      <div class={`preview-stage mode-${viewMode}`}>
        {viewMode !== 'phone' && <ScaledFrame title="Xem trước trên máy tính" size={DESKTOP_SIZE} config={config} kind="desktop" />}
        {viewMode !== 'desktop' && <ScaledFrame title="Xem trước trên điện thoại" size={PHONE_SIZE} config={config} kind="phone" />}
      </div>
    </section>
  );
}

// An iframe rendered at its real size (so the invitation lays out like on that device), then scaled down to fit.
function ScaledFrame({ title, size, config, kind }) {
  const holderRef = useRef(null);
  const frameRef = useRef(null);
  const isReadyRef = useRef(false);
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    const measure = () => {
      const holder = holderRef.current;
      if (!holder) return; // the frame was just removed (tab switched): nothing to measure
      const maxHeight = Math.max(260, window.innerHeight - 150);
      setScale(Math.min(1, holder.clientWidth / size.width, maxHeight / size.height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(holderRef.current);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.source !== frameRef.current?.contentWindow || event.data?.type !== 'preview-ready') return;
      isReadyRef.current = true;
      sendConfig();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [config]);

  useEffect(() => {
    if (isReadyRef.current) sendConfig();
  }, [config]);

  function sendConfig() {
    frameRef.current?.contentWindow?.postMessage({ type: 'preview-config', config }, '*');
  }

  return (
    <div class={`frame-holder frame-${kind}`} ref={holderRef}>
      <div class="frame-box" style={{ width: `${size.width * scale}px`, height: `${size.height * scale}px` }}>
        <div class={`device device-${kind}`} style={{ width: `${size.width}px`, height: `${size.height}px`, transform: `scale(${scale})` }}>
          <iframe ref={frameRef} src="/preview" title={title} loading="eager" />
        </div>
      </div>
      <p class="frame-caption">{kind === 'desktop' ? 'Máy tính' : 'Điện thoại'}</p>
    </div>
  );
}
