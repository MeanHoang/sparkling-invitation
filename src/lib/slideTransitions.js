// Slide-to-slide transitions, played with GSAP. Each kind moves the whole screen, like a slider (not a scrolling page).
import { gsap } from 'gsap';

const DURATION = 0.85;

// direction: +1 = going forward (next slide), -1 = going back.
export function playSlideTransition(kind, outgoingSlide, incomingSlide, direction, onDone) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const effectiveKind = reduceMotion ? 'fade' : kind;
  const timeline = gsap.timeline({ onComplete: () => finish(outgoingSlide, incomingSlide, onDone) });

  gsap.set(incomingSlide, { autoAlpha: 1, zIndex: 2 });
  gsap.set(outgoingSlide, { zIndex: 1 });

  if (effectiveKind === 'slide-up') {
    timeline.fromTo(incomingSlide, { yPercent: 100 * direction }, { yPercent: 0, duration: DURATION, ease: 'power3.inOut' }, 0);
    timeline.to(outgoingSlide, { yPercent: -35 * direction, duration: DURATION, ease: 'power3.inOut' }, 0);
  } else if (effectiveKind === 'slide-left') {
    timeline.fromTo(incomingSlide, { xPercent: 100 * direction }, { xPercent: 0, duration: DURATION, ease: 'power3.inOut' }, 0);
    timeline.to(outgoingSlide, { xPercent: -35 * direction, duration: DURATION, ease: 'power3.inOut' }, 0);
  } else if (effectiveKind === 'fade-zoom') {
    timeline.fromTo(incomingSlide, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, duration: DURATION, ease: 'power2.out' }, 0.1);
    timeline.to(outgoingSlide, { autoAlpha: 0, scale: 1.08, duration: DURATION * 0.8, ease: 'power2.in' }, 0);
  } else if (effectiveKind === 'wipe') {
    const hiddenInset = direction > 0 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)';
    timeline.fromTo(incomingSlide, { clipPath: hiddenInset }, { clipPath: 'inset(0% 0% 0% 0%)', duration: DURATION + 0.15, ease: 'power4.inOut' }, 0);
    timeline.to(outgoingSlide, { scale: 1.06, duration: DURATION + 0.15, ease: 'power2.inOut' }, 0);
  } else if (effectiveKind === 'veil') {
    timeline.fromTo(incomingSlide, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: DURATION + 0.2, ease: 'power2.out' }, 0.15);
    timeline.to(outgoingSlide, { autoAlpha: 0, y: -28, duration: DURATION, ease: 'power2.in' }, 0);
  } else if (effectiveKind === 'circle') {
    timeline.fromTo(incomingSlide, { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(150% at 50% 55%)', duration: DURATION + 0.2, ease: 'power3.inOut' }, 0);
    timeline.to(outgoingSlide, { scale: 0.94, duration: DURATION + 0.2, ease: 'power2.inOut' }, 0);
  } else if (effectiveKind === 'cards') {
    const incomingOnTop = direction > 0;
    gsap.set(incomingSlide, { zIndex: incomingOnTop ? 3 : 1 });
    gsap.set(outgoingSlide, { zIndex: incomingOnTop ? 1 : 3 });
    if (incomingOnTop) {
      timeline.fromTo(incomingSlide, { yPercent: 100 }, { yPercent: 0, duration: DURATION, ease: 'power3.out' }, 0);
      timeline.to(outgoingSlide, { scale: 0.9, autoAlpha: 0.5, duration: DURATION, ease: 'power3.out' }, 0);
    } else {
      gsap.set(incomingSlide, { scale: 0.9, autoAlpha: 0.5 });
      timeline.to(outgoingSlide, { yPercent: 100, duration: DURATION, ease: 'power3.in' }, 0);
      timeline.to(incomingSlide, { scale: 1, autoAlpha: 1, duration: DURATION, ease: 'power3.out' }, 0);
    }
  } else {
    timeline.fromTo(incomingSlide, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 0);
    timeline.to(outgoingSlide, { autoAlpha: 0, duration: 0.4 }, 0);
  }
  return timeline;
}

// Everything inside the incoming slide that is marked data-in fades and rises in, one after another.
export function playSlideContentEntrance(slide) {
  const items = slide.querySelectorAll('[data-in]');
  gsap.fromTo(items, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.09, delay: 0.3, ease: 'power3.out' });
  const words = slide.querySelectorAll('.word');
  gsap.fromTo(words, { yPercent: 70, rotate: 5, autoAlpha: 0 }, { yPercent: 0, rotate: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12, delay: 0.35, ease: 'back.out(1.6)' });
}

function finish(outgoingSlide, incomingSlide, onDone) {
  gsap.set(outgoingSlide, { autoAlpha: 0, clearProps: 'transform,clipPath,scale,zIndex,y' });
  gsap.set(incomingSlide, { clearProps: 'transform,clipPath,scale,zIndex,y' });
  gsap.set(incomingSlide, { autoAlpha: 1 });
  onDone();
}
