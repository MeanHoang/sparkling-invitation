// Live preview of the invitation on ONE device at a time (desktop or phone, switchable); it can be enlarged to full screen to try it for real.
import { useEffect, useRef, useState } from 'preact/hooks';

const DESKTOP_SIZE = { width: 1280, height: 720 };
const PHONE_SIZE = { width: 390, height: 780 };

export function PreviewPanel({ config, toolbarExtra }) {
  const [deviceKind, setDeviceKind] = useState('desktop');
  const [isExpanded, setIsExpanded] = useState(false);
  const smallFrameStopRef = useRef(null);
  const isDesktop = deviceKind === 'desktop';
  return (
    <section class="preview-panel" aria-label="Xem trước thiệp">
      <div class="preview-toolbar">
        <div class="preview-tabs" role="tablist">
          {[['desktop', 'Máy tính'], ['phone', 'Điện thoại']].map(([kind, label]) => (
            <button type="button" key={kind} role="tab" aria-selected={deviceKind === kind} class={deviceKind === kind ? 'tab is-active' : 'tab'} onClick={() => setDeviceKind(kind)}>{label}</button>
          ))}
        </div>
        {toolbarExtra}
      </div>
      <div class={`preview-stage mode-${deviceKind}`}>
        <ScaledFrame stopRef={smallFrameStopRef} key={deviceKind} title={isDesktop ? 'Xem trước trên máy tính' : 'Xem trước trên điện thoại'} size={isDesktop ? DESKTOP_SIZE : PHONE_SIZE} config={config} kind={deviceKind} onExpand={() => { if (smallFrameStopRef.current) smallFrameStopRef.current(); setIsExpanded(true); }} />
      </div>
      {isExpanded && <ExpandedPreview kind={deviceKind} config={config} onClose={() => setIsExpanded(false)} />}
    </section>
  );
}

// Full-screen preview at the device's real size, so the person can scroll through the invitation like a guest would.
function ExpandedPreview({ kind, config, onClose }) {
  const { frameRef, music, toggleMusic, replayEnvelope } = usePreviewFrame(config);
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
      <div class="overlay-tools">
        <ReplayButton onReplay={replayEnvelope} />
        <MusicToggle music={music} onToggle={toggleMusic} />
      </div>
      <div class={`overlay-device device-${kind}`}>
        <iframe ref={frameRef} src="/preview" allow="autoplay" title={kind === 'desktop' ? 'Máy tính toàn màn hình' : 'Điện thoại toàn màn hình'} />
      </div>
    </div>
  );
}

// Sends the current config to a /preview iframe once it says it is ready, and again on every change.
function usePreviewFrame(config) {
  const frameRef = useRef(null);
  const isReadyRef = useRef(false);
  const [music, setMusic] = useState({ isPlaying: false, isAvailable: true });

  useEffect(() => {
    const onMessage = (event) => {
      if (event.source !== frameRef.current?.contentWindow || !event.data) return;
      if (event.data.type === 'preview-music-state') setMusic({ isPlaying: event.data.isPlaying, isAvailable: event.data.isAvailable });
      if (event.data.type !== 'preview-ready') return;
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

  function sendToFrame(type) {
    frameRef.current?.contentWindow?.postMessage({ type }, '*');
  }

  return {
    frameRef,
    music,
    toggleMusic: () => sendToFrame(music.isPlaying ? 'preview-music-off' : 'preview-music-on'),
    stopMusic: () => sendToFrame('preview-music-off'),
    replayEnvelope: () => sendToFrame('preview-replay-envelope'),
  };
}

// An iframe rendered at its real size (so the invitation lays out like on that device), then scaled down to fit.
function ScaledFrame({ title, size, config, kind, onExpand, stopRef }) {
  const holderRef = useRef(null);
  const { frameRef, music, toggleMusic, stopMusic, replayEnvelope } = usePreviewFrame(config);
  if (stopRef) stopRef.current = stopMusic; // lets the panel silence this small frame when the full-screen one opens
  const [scale, setScale] = useState(0.4);

  useEffect(() => {
    // Fit the whole device (plus the toolbar above and the buttons below) inside the visible screen, so no scrolling is needed to see it all.
    const measure = () => {
      const holder = holderRef.current;
      if (!holder) return; // the frame was just removed: nothing to measure
      const panel = holder.closest('.preview-panel');
      const toolbarHeight = panel ? panel.querySelector('.preview-toolbar').offsetHeight + 14 : 60;
      const footer = holder.querySelector('.frame-footer');
      const footerHeight = footer ? footer.offsetHeight + 14 : 56;
      const pinnedHeaderHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pinned-header-height')) || 0;
      const deviceRing = kind === 'phone' ? 26 : 18; // the dark frame drawn around the screen
      const maxHeight = Math.max(220, window.innerHeight - pinnedHeaderHeight - 12 - toolbarHeight - footerHeight - deviceRing - 16);
      setScale(Math.min(1, (holder.clientWidth - deviceRing) / size.width, maxHeight / size.height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(holderRef.current);
    const pinnedHeader = document.querySelector('.editor-header.is-pinned');
    if (pinnedHeader) observer.observe(pinnedHeader);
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
          <iframe ref={frameRef} src="/preview" allow="autoplay" title={title} loading="eager" />
        </div>
      </div>
      <div class="frame-footer">
        <ReplayButton onReplay={replayEnvelope} />
        <MusicToggle music={music} onToggle={toggleMusic} />
        <button type="button" class="expand-button" onClick={onExpand} aria-label={`Phóng to xem trước trên ${kind === 'desktop' ? 'máy tính' : 'điện thoại'}`}>⤢ Phóng to</button>
      </div>
    </div>
  );
}

// Shows the opening screen (envelope or card) again, so it can be watched as often as needed.
function ReplayButton({ onReplay }) {
  return <button type="button" class="expand-button" onClick={onReplay}>↺ Xem lại màn mở thiệp</button>;
}

// "Listen to the music" button: shown only when the invitation has music; shows whether sound is really on.
function MusicToggle({ music, onToggle }) {
  if (!music.isAvailable) return null;
  return (
    <button type="button" class="expand-button music-toggle" onClick={onToggle} aria-pressed={music.isPlaying}>
      {music.isPlaying ? '🔊 Tắt nhạc' : '🔈 Nghe thử nhạc'}
    </button>
  );
}
