// The invitation a guest sees: envelope intro, then a full-screen slider of slides.
import { useEffect, useRef, useState } from 'preact/hooks';
import { findTemplate, buildThemeVariables, buildSlideIds, buildInvitationTitle } from '../lib/templates.js';
import { useSlideDeck } from '../lib/useSlideDeck.js';
import { createConfetti } from '../lib/confetti.js';
import { createMusicPlayer } from '../lib/music.js';
import { CoverSlide, GallerySlide, WhenSlide, WhereSlide, FinalSlide } from './Slides.jsx';
import { Decor } from './Decor.jsx';
import { Envelope } from './Envelope.jsx';

export function Story({ config, embed }) {
  const template = findTemplate(config.template);
  const slideIds = buildSlideIds(config);
  const deckRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiRef = useRef(null);
  const musicRef = useRef(null);
  const [isOpened, setIsOpened] = useState(embed);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const { activeId, goToSlide, goToRelativeSlide } = useSlideDeck({ deckRef, slideIds, transitionKind: template.transition, enabled: isOpened });
  const activeIndex = slideIds.indexOf(activeId);

  useEffect(() => {
    confettiRef.current = createConfetti(confettiCanvasRef.current);
    return () => confettiRef.current.destroy();
  }, []);

  // Rebuild the music player when the music setting changes (preview); keep playing state off in embeds.
  useEffect(() => {
    musicRef.current = createMusicPlayer(config.music);
    setIsMusicPlaying(false);
    return () => musicRef.current.stop();
  }, [config.music.mode, config.music.url]);

  function openEnvelope() {
    setIsOpened(true);
    confettiRef.current.burst(window.innerWidth / 2, window.innerHeight * 0.45, 160);
    toggleMusic(true);
  }

  function blowCandles() {
    if (candlesBlown || config.type !== 'birthday') return;
    setCandlesBlown(true);
    confettiRef.current.burst(window.innerWidth / 2, window.innerHeight * 0.4, 200);
  }

  async function toggleMusic(forceOn) {
    const player = musicRef.current;
    if (!player.isAvailable) return;
    if (player.isPlaying() && forceOn !== true) {
      player.stop();
      setIsMusicPlaying(false);
    } else {
      await player.start();
      setIsMusicPlaying(player.isPlaying());
    }
  }

  async function shareInvitation() {
    const url = embed ? window.parent.location.href : location.href;
    if (navigator.share && !embed) {
      try {
        await navigator.share({ title: buildInvitationTitle(config), url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch (error) {
      // Clipboard blocked (for example inside an iframe): nothing else to do.
    }
  }

  const isLastSlide = activeIndex === slideIds.length - 1;
  return (
    <div class="story" data-template={template.id} data-font={template.font} data-transition={template.transition} data-embed={embed ? 'yes' : 'no'} style={buildThemeVariables(config)}>
      <Decor template={template} />
      <div class="deck" ref={deckRef}>
        {slideIds.map((slideId) => renderSlide(slideId))}
      </div>
      <canvas class="confetti-canvas" ref={confettiCanvasRef} aria-hidden="true" />

      <nav class="dots" aria-label="Các trang của thiệp">
        {slideIds.map((slideId, index) => (
          <button type="button" key={slideId} class={index === activeIndex ? 'dot-button is-active' : 'dot-button'} onClick={() => goToSlide(slideId)} aria-label={`Trang ${index + 1}`} aria-current={index === activeIndex} />
        ))}
      </nav>
      {!isLastSlide && isOpened && (
        <button type="button" class="next-button" onClick={() => goToRelativeSlide(1)} aria-label="Trang tiếp theo">
          <span>{activeIndex === 0 ? 'Vuốt hoặc bấm để xem tiếp' : ''}</span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      )}
      {!embed && musicRef.current && musicRef.current.isAvailable && isOpened && (
        <button type="button" class="music-button" onClick={() => toggleMusic()} aria-label={isMusicPlaying ? 'Tắt nhạc' : 'Bật nhạc'}>{isMusicPlaying ? '🔊' : '🔇'}</button>
      )}
      {!embed && <Envelope config={config} onOpen={openEnvelope} />}
    </div>
  );

  function renderSlide(slideId) {
    if (slideId === 'cover') return <CoverSlide key={slideId} config={config} candlesBlown={candlesBlown} onBlowCandles={blowCandles} />;
    if (slideId === 'gallery') return <GallerySlide key={slideId} config={config} />;
    if (slideId === 'when') return <WhenSlide key={slideId} config={config} active={activeId === 'when'} />;
    if (slideId === 'where') return <WhereSlide key={slideId} config={config} active={activeId === 'where'} />;
    return <FinalSlide key={slideId} config={config} active={activeId === 'final'} onShare={shareInvitation} />;
  }
}
