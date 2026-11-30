// Slider behaviour: one slide at a time, changed by wheel, swipe, keyboard or dots. Never scrolls the page.
import { useEffect, useRef, useState } from 'preact/hooks';
import { gsap } from 'gsap';
import { playSlideTransition, playSlideContentEntrance } from './slideTransitions.js';

const COOLDOWN_MS = 1000;
const WHEEL_THRESHOLD = 24;
const SWIPE_THRESHOLD_PX = 45;

export function useSlideDeck({ deckRef, slideIds, transitionKind, enabled }) {
  const [activeId, setActiveId] = useState(slideIds[0]);
  const engine = useRef({ activeId: slideIds[0], busy: false, lockedUntil: 0, slideIds, transitionKind });
  engine.current.slideIds = slideIds;
  engine.current.transitionKind = transitionKind;
  const slideKey = slideIds.join('|');

  // Show only the active slide whenever the slide list changes (e.g. a gallery photo was added).
  useEffect(() => {
    const slides = getSlideElements(deckRef.current);
    if (!slides.length) return;
    if (!slideIds.includes(engine.current.activeId)) {
      engine.current.activeId = slideIds[0];
      setActiveId(slideIds[0]);
    }
    slides.forEach((slide) => {
      if (slide.dataset.slideId !== engine.current.activeId && !engine.current.busy) gsap.set(slide, { autoAlpha: 0 });
    });
  }, [slideKey]);

  // First slide's content enters once the deck is allowed to show (after the envelope opens).
  useEffect(() => {
    if (!enabled) return;
    const firstSlide = getSlideElements(deckRef.current).find((slide) => slide.dataset.slideId === engine.current.activeId);
    if (firstSlide) {
      gsap.set(firstSlide, { autoAlpha: 1 });
      playSlideContentEntrance(firstSlide);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    const deck = deckRef.current;
    const listeners = createInputListeners(goToRelativeSlide);
    deck.addEventListener('wheel', listeners.onWheel, { passive: false });
    deck.addEventListener('touchstart', listeners.onTouchStart, { passive: true });
    deck.addEventListener('touchend', listeners.onTouchEnd, { passive: true });
    window.addEventListener('keydown', listeners.onKeyDown);
    return () => {
      deck.removeEventListener('wheel', listeners.onWheel);
      deck.removeEventListener('touchstart', listeners.onTouchStart);
      deck.removeEventListener('touchend', listeners.onTouchEnd);
      window.removeEventListener('keydown', listeners.onKeyDown);
    };
  }, [enabled]);

  function goToSlide(targetId) {
    const state = engine.current;
    if (state.busy || targetId === state.activeId || performance.now() < state.lockedUntil) return;
    const slides = getSlideElements(deckRef.current);
    const outgoing = slides.find((slide) => slide.dataset.slideId === state.activeId);
    const incoming = slides.find((slide) => slide.dataset.slideId === targetId);
    if (!outgoing || !incoming) return;
    const direction = state.slideIds.indexOf(targetId) > state.slideIds.indexOf(state.activeId) ? 1 : -1;
    state.busy = true;
    state.lockedUntil = performance.now() + COOLDOWN_MS;
    state.activeId = targetId;
    setActiveId(targetId);
    playSlideTransition(state.transitionKind, outgoing, incoming, direction, () => { state.busy = false; });
    playSlideContentEntrance(incoming);
  }

  function goToRelativeSlide(step) {
    const state = engine.current;
    const targetId = state.slideIds[state.slideIds.indexOf(state.activeId) + step];
    if (targetId) goToSlide(targetId);
  }

  return { activeId, goToSlide, goToRelativeSlide };
}

// ---------- helpers ----------

function createInputListeners(goToRelativeSlide) {
  let touchStart = null;
  return {
    onWheel(event) {
      event.preventDefault();
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(delta) >= WHEEL_THRESHOLD) goToRelativeSlide(delta > 0 ? 1 : -1);
    },
    onTouchStart(event) {
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    },
    onTouchEnd(event) {
      if (!touchStart) return;
      const deltaX = touchStart.x - event.changedTouches[0].clientX;
      const deltaY = touchStart.y - event.changedTouches[0].clientY;
      touchStart = null;
      const dominant = Math.abs(deltaY) >= Math.abs(deltaX) ? deltaY : deltaX;
      if (Math.abs(dominant) >= SWIPE_THRESHOLD_PX) goToRelativeSlide(dominant > 0 ? 1 : -1);
    },
    onKeyDown(event) {
      if (event.target.closest && event.target.closest('input, textarea, select')) return; // typing a name must not change slides
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(event.key)) {
        event.preventDefault();
        goToRelativeSlide(1);
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) {
        event.preventDefault();
        goToRelativeSlide(-1);
      }
    },
  };
}

function getSlideElements(deckElement) {
  return deckElement ? [...deckElement.querySelectorAll(':scope > .slide')] : [];
}
