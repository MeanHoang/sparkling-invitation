// How a guest moves through the invitation: by themselves scrolling, or automatically at a chosen speed.
export const AUTOPLAY_SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

// Seconds each slide stays on screen at speed 1 (a design choice, not a measured value); a higher speed shortens it.
const SECONDS_PER_SLIDE_AT_SPEED_ONE = 5;

export function getSlideSeconds(speed) {
  return SECONDS_PER_SLIDE_AT_SPEED_ONE / (AUTOPLAY_SPEEDS.includes(speed) ? speed : 1);
}

export function pickAutoplay(value) {
  return {
    enabled: Boolean(value && value.enabled),
    speed: AUTOPLAY_SPEEDS.includes(value && value.speed) ? value.speed : 1,
  };
}
