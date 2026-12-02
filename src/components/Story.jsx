// The invitation a guest sees: envelope intro, then a full-screen slider of slides.
import { useEffect, useRef, useState } from 'preact/hooks';
import { findTemplate, findPalette, buildThemeVariables, buildSlideIds } from '../lib/templates.js';
import { useSlideDeck } from '../lib/useSlideDeck.js';
import { createConfetti } from '../lib/confetti.js';
import { createMusicPlayer } from '../lib/music.js';
import { loadTemplateFonts, loadLanguageFonts } from '../lib/fonts.js';
import { getSlideSeconds } from '../lib/autoplay.js';
import { getTexts } from '../lib/i18n.js';
import { countOncePerVisit } from '../lib/api.js';
import { CoverSlide, GallerySlide, WhenSlide, WhereSlide, FinalSlide } from './Slides.jsx';
import { Envelope } from './Envelope.jsx';
import { OpeningCard } from './OpeningCard.jsx';
import { Icon } from './Icon.jsx';

// What falls or floats when the envelope opens, per template.
const CELEBRATION_STYLE = { luxe: 'petals', letter: 'sparks', sweet: 'petals', pop: 'shapes', retro: 'confetti', editorial: 'confetti' };

export function Story({ config, embed, showEnvelope = !embed, initialSlide = 0, invitationId = '' }) {
  const template = findTemplate(config.template);
  const palette = findPalette(template, config.palette);
  const slideIds = buildSlideIds(config);
  const texts = getTexts(config.language);
  const storyRef = useRef(null);
  const deckRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiRef = useRef(null);
  const musicRef = useRef(null);
  const [isOpened, setIsOpened] = useState(!showEnvelope);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const { activeId, goToSlide, goToRelativeSlide } = useSlideDeck({ deckRef, slideIds, transitionKind: template.transition, enabled: isOpened });
  const activeIndex = slideIds.indexOf(activeId);

  useEffect(() => { loadTemplateFonts(template.id); }, [template.id]);
  useEffect(() => { loadLanguageFonts(config.language); }, [config.language]);

  // Auto mode: move to the next slide after a pause that depends on the speed; stops on the last slide.
  // A new timer starts after every slide change, so a guest who scrolls by hand also gets the full pause.
  // It waits while the guest is typing in the reply form.
  useEffect(() => {
    if (!isOpened || !config.autoplay.enabled || activeIndex >= slideIds.length - 1) return undefined;
    const timer = setInterval(() => {
      const focused = document.activeElement;
      const isTyping = focused && (focused.tagName === 'INPUT' || focused.tagName === 'TEXTAREA');
      if (!isTyping) goToRelativeSlide(1);
    }, getSlideSeconds(config.autoplay.speed) * 1000);
    return () => clearInterval(timer);
  }, [isOpened, config.autoplay.enabled, config.autoplay.speed, activeId, slideIds.length]);

  // Design lab only: jump to a given slide a moment after the first one has shown.
  useEffect(() => {
    if (!initialSlide) return undefined;
    const timer = setTimeout(() => goToSlide(slideIds[initialSlide]), 1200);
    return () => clearTimeout(timer);
  }, []);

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

  // Gentle pointer parallax on desktop: the story exposes --mx / --my in the range -1..1 for photos to use.
  useEffect(() => {
    const story = storyRef.current;
    const onPointerMove = (event) => {
      story.style.setProperty('--mx', ((event.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      story.style.setProperty('--my', ((event.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  function openEnvelope() {
    if (!embed && invitationId) countOncePerVisit(invitationId, 'open');
    setIsOpened(true);
    celebrate();
    toggleMusic(true);
  }

  // Confetti in the invitation's own colours, not a rainbow.
  function celebrate() {
    const style = CELEBRATION_STYLE[template.id] || 'confetti';
    // Dark ink pieces look like dirt on soft effects; only confetti and shapes use the ink colour.
    const accent = config.colors.accent || palette.accent;
    const colors = style === 'confetti' || style === 'shapes' ? [accent, palette.accent2, palette.ink] : [accent, palette.accent2, accent];
    const count = style === 'bubbles' ? 28 : style === 'shapes' ? 46 : style === 'petals' ? 70 : 130;
    confettiRef.current.burst(window.innerWidth / 2, window.innerHeight * 0.42, count, colors, style);
    // Two waves read as a celebration, one burst reads as a puff.
    setTimeout(() => confettiRef.current && confettiRef.current.burst(window.innerWidth / 2, window.innerHeight * 0.5, Math.round(count / 2), colors, style), 380);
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

  // Editor preview: the editor's own button controls the music of the frame, and the frame reports whether sound is really on.
  useEffect(() => {
    if (!embed) return undefined;
    const onEditorMessage = (event) => {
      if (event.source !== window.parent || !event.data) return;
      // Explicit "on" / "off" (never "flip"), so a repeated message cannot undo itself.
      if (event.data.type === 'preview-music-on' && !musicRef.current.isPlaying()) toggleMusic(true);
      if (event.data.type === 'preview-music-off' && musicRef.current.isPlaying()) toggleMusic(false);
    };
    window.addEventListener('message', onEditorMessage);
    return () => window.removeEventListener('message', onEditorMessage);
  }, [embed]);
  useEffect(() => {
    if (embed) window.parent.postMessage({ type: 'preview-music-state', isPlaying: isMusicPlaying, isAvailable: musicRef.current.isAvailable }, '*');
  }, [embed, isMusicPlaying, config.music.mode]);

  const isLastSlide = activeIndex === slideIds.length - 1;
  useEffect(() => {
    if (!embed && invitationId && isOpened && isLastSlide) countOncePerVisit(invitationId, 'finish');
  }, [isLastSlide, isOpened]);
  const counter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(slideIds.length).padStart(2, '0')}`;
  return (
    <div class="story" ref={storyRef} data-template={template.id} data-transition={template.transition} data-lang={config.language} data-embed={embed ? 'yes' : 'no'} style={buildThemeVariables(config)}>
      <div class="deck" ref={deckRef}>
        {slideIds.map((slideId) => renderSlide(slideId))}
      </div>
      <canvas class="confetti-canvas" ref={confettiCanvasRef} aria-hidden="true" />

      <nav class="progress" aria-label={texts.progressLabel}>
        <span class="progress-counter">{counter}</span>
        <span class="progress-bars">
          {slideIds.map((slideId, index) => (
            <button type="button" key={slideId} class={index === activeIndex ? 'bar is-active' : index < activeIndex ? 'bar is-done' : 'bar'} onClick={() => goToSlide(slideId)} aria-label={`Trang ${index + 1}`} aria-current={index === activeIndex} />
          ))}
        </span>
      </nav>
      {!isLastSlide && isOpened && (
        <button type="button" class="next-button" onClick={() => goToRelativeSlide(1)} aria-label={texts.nextPage}>
          <span>{activeIndex === 0 ? texts.swipeHint : ''}</span>
          <Icon name="chevron" size={22} />
        </button>
      )}
      {!embed && musicRef.current && musicRef.current.isAvailable && isOpened && (
        <button type="button" class="music-button" onClick={() => toggleMusic()} aria-label={isMusicPlaying ? texts.musicOff : texts.musicOn}>
          <Icon name={isMusicPlaying ? 'volume' : 'mute'} size={20} />
        </button>
      )}
      {showEnvelope && (template.opening === 'card' ? <OpeningCard config={config} onOpen={openEnvelope} /> : <Envelope config={config} onOpen={openEnvelope} />)}
    </div>
  );

  function renderSlide(slideId) {
    if (slideId === 'cover') return <CoverSlide key={slideId} config={config} />;
    if (slideId === 'gallery') return <GallerySlide key={slideId} config={config} />;
    if (slideId === 'when') return <WhenSlide key={slideId} config={config} active={activeId === 'when'} />;
    if (slideId === 'where') return <WhereSlide key={slideId} config={config} active={activeId === 'where'} />;
    return <FinalSlide key={slideId} config={config} invitationId={invitationId} isPreview={embed} />;
  }
}
