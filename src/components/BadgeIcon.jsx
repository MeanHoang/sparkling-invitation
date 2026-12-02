// Drawn icons for the badge on the cover photo. White shapes with details in a dark tint of the badge colour (--badge-ink), so the whole badge follows the colour the owner picks.

export function BadgeIcon({ kind }) {
  const Icon = ICONS[kind] || ICONS.cake;
  return (
    <svg class="badge-svg" viewBox="0 0 32 32" aria-hidden="true">
      <Icon />
    </svg>
  );
}

const ICONS = {
  cake: () => (
    <>
      {[9.4, 14.8, 20.2].map((x) => (
        <g key={x}>
          <rect x={x} y="7" width="2.6" height="6" rx="1.1" class="bi-w" />
          <path d={`M${x + 1.3} 1.8c1.5 1.5 1.6 2.8 0 4-1.6-1.2-1.5-2.5 0-4z`} class="bi-f" />
        </g>
      ))}
      <rect x="5" y="12.5" width="22" height="14" rx="3" class="bi-w" />
      <path d="M5 17.5c1.8 2.6 3.6 2.6 5.4 0 1.8 2.6 3.6 2.6 5.4 0 1.8 2.6 3.6 2.6 5.4 0 1.8 2.6 3.6 2.6 5.4 0v-2.5a3 3 0 0 0-3-2.5H8a3 3 0 0 0-3 2.5z" class="bi-d bi-soft" />
      <circle cx="11" cy="22.5" r="1.3" class="bi-d" />
      <circle cx="16" cy="23.5" r="1.3" class="bi-d" />
      <circle cx="21" cy="22.5" r="1.3" class="bi-d" />
      <rect x="3" y="26.5" width="26" height="2.6" rx="1.3" class="bi-w" />
    </>
  ),
  balloon: () => (
    <>
      <ellipse cx="16" cy="13" rx="9" ry="11" class="bi-w" />
      <ellipse cx="12.6" cy="8.6" rx="2.2" ry="3.4" transform="rotate(24 12.6 8.6)" class="bi-d bi-soft" />
      <path d="M16 23.6l-2.8 3.2h5.6z" class="bi-w" />
      <path d="M16 26.8c-2.6 1.5-2.6 3 0 4.4" class="bi-line" />
    </>
  ),
  gift: () => (
    <>
      <rect x="6" y="14" width="20" height="14" rx="2.2" class="bi-w" />
      <rect x="4" y="10" width="24" height="6" rx="2.2" class="bi-w" />
      <rect x="14.4" y="10" width="3.2" height="18" class="bi-d" />
      <path d="M16 10c-1-4.6-6.6-5.4-6.6-2.4S14.600 11 16 10zM16 10c1-4.6 6.600-5.400 6.600-2.400S17.400 11 16 10z" class="bi-d" />
    </>
  ),
  party: () => (
    <>
      <path d="M4.5 28L9.500 12l10.500 10.500z" class="bi-w" />
      <path d="M8.200 17.300l6.500 6.500M6.300 23.200l2.600 2.600" class="bi-line-d" />
      <path d="M16 7l1.200 3.200M23 12.500l3.200-1M21.500 5.500l-.6 3.400" class="bi-line" />
      <circle cx="24.500" cy="6.500" r="1.700" class="bi-w" />
      <circle cx="26.500" cy="17.500" r="1.500" class="bi-w" />
      <circle cx="14" cy="4.500" r="1.400" class="bi-w" />
    </>
  ),
  crown: () => (
    <>
      <path d="M5 24.500L3.500 9.500l7.500 6 5-9 5 9 7.500-6L27 24.500z" class="bi-w" />
      <rect x="5" y="25.500" width="22" height="3" rx="1.400" class="bi-w" />
      <circle cx="10.500" cy="20.500" r="1.700" class="bi-d" />
      <circle cx="16" cy="20.500" r="1.700" class="bi-d" />
      <circle cx="21.500" cy="20.500" r="1.700" class="bi-d" />
    </>
  ),
  star: () => <path d="M16 2.800l4 8.300 9.100 1.200-6.700 6.300 1.700 9L16 23.100l-8.100 4.500 1.700-9L2.900 12.300 12 11.100z" class="bi-w" />,
  heart: () => <path d="M16 28.500C5 20.500 3 14 3 10.600 3 6.600 6 4.200 9.400 4.200c2.900 0 5 1.600 6.600 4.200 1.700-2.600 3.800-4.200 6.700-4.200C26 4.200 29 6.600 29 10.600c0 3.400-2 9.900-13 17.900z" class="bi-w" />,
};
