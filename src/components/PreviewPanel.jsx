// Live preview of the invitation on ONE device at a time (desktop or phone, switchable); it can be enlarged to full screen to try it for real.
import { useEffect, useRef, useState } from 'preact/hooks';

const DESKTOP_SIZE = { width: 1280, height: 720 };
const PHONE_SIZE = { width: 390, height: 780 };

export function PreviewPanel({ config }) {
  const [deviceKind, setDeviceKind] = useState('desktop');
  const [isExpanded, setIsExpanded] = useState(false);
  const isDesktop = deviceKind === 'desktop';
  return (
    <section class="preview-panel" aria-label="Xem trước thiệp">
      <div class="preview-tabs" role="tablist">
        {[['desktop', 'Máy tính'], ['phone', 'Điện thoại']].map(([kind, label]) => (
          <button type="button" key={kind} role="tab" aria-selected={deviceKind === kind} class={deviceKind === kind ? 'tab is-active' : 'tab'} onClick={() => setDeviceKind(kind)}>{label}</button>
        ))}
      </div>
      <div class={`preview-stage mode-${deviceKind}`}>
        <ScaledFrame key={deviceKind} title={isDesktop ? 'Xem trước trên máy tính' : 'Xem trước trên điện thoại'} size={isDesktop ? DESKTOP_SIZE : PHONE_SIZE} config={config} kind={deviceKind} onExpand={() => setIsExpanded(true)} />
      </div>
      {isExpanded && <ExpandedPreview kind={deviceKind} config={config} onClose={() => setIsExpanded(false)} />}
    </section>
  );
}

// Full-screen preview at the device's real size, so the person can scroll through the invitation like a guest would.
function ExpandedPreview({ kind, config, onClose }) {
  const frameRef = usePreviewFrame(config);
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    const onFrameMessage = (event) => { if (event.data && event.data.type === 'preview-escape') onClose(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('message', onFrameMessage);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('message', onFrameMessage);
      document.body.style.overflow = '';
    };
  }, []);
  return (
    <div class={`preview-overlay overlay-${kind}`} role="dialog" aria-modal="true" aria-label="Xem trước toàn màn hình">
      <button type="button" class="overlay-close" onClick={onClose}>Đóng (Esc)</button>
      <div class={`overlay-device device-${kind}`}>
        <iframe ref={frameRef} src="/preview" title={kind === 'desktop' ? 'Máy tính toàn màn hình' : 'Điện thoại toàn màn hình'} />
      </div>
    </div>
  );
}

// Sends the current config to a /preview iframe once it says it is ready, and again on every change.
function usePreviewFrame(config) {
  const frameRef = useRef(null);
  const isReadyRef = useRef(false);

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

  return frameRef;
}

// An iframe rendered at its real size (so the invitation lays out like on that device), then scaled down to fit.
function ScaledFrame({ title, size, config, kind, onExpand }) {
  const holderRef = useRef(null);
  const frameRef = usePreviewFrame(config);
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    const measure = () => {
      const holder = holderRef.current;
      if (!holder) return; // the frame was just removed: nothing to measure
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

  return (
    <div class={`frame-holder frame-${kind}`} ref={holderRef}>
      <div class="frame-box" style={{ width: `${size.width * scale}px`, height: `${size.height * scale}px` }}>
        <div class={`device device-${kind}`} style={{ width: `${size.width}px`, height: `${size.height}px`, transform: `scale(${scale})` }}>
          <iframe ref={frameRef} src="/preview" title={title} loading="eager" />
        </div>
      </div>
      <div class="frame-footer">
        <button type="button" class="expand-button" onClick={onExpand} aria-label={`Phóng to xem trước trên ${kind === 'desktop' ? 'máy tính' : 'điện thoại'}`}>⤢ Phóng to</button>
      </div>
    </div>
  );
}
