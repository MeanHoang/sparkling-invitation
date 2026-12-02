// Fine-line icons for the badge on the cover photo (24px grid): thin white strokes with rounded ends and a faint fill for depth. Colour comes from the badge, so they follow whatever colour the owner picks.

export function BadgeIcon({ kind }) {
  const Icon = ICONS[kind] || ICONS.cake;
  return (
    <svg class="badge-svg" viewBox="0 0 24 24" aria-hidden="true">
      <Icon />
    </svg>
  );
}

const ICONS = {
  cake: () => (
    <>
      {[8.5, 12, 15.5].map((x) => (
        <g key={x}>
          <path d={`M${x} 12.6v-2.4`} class="bi-l" />
          <path d={`M${x} 8.900c-.9-.7-.9-1.600 0-2.600.9 1 .9 1.900 0 2.600z`} class="bi-l bi-f" />
        </g>
      ))}
      <path d="M5 20.500v-6.400a1.600 1.600 0 0 1 1.600-1.500h10.800a1.600 1.600 0 0 1 1.600 1.500v6.400z" class="bi-l bi-f" />
      <path d="M5 16.600c1.200 1.100 2.300 1.100 3.500 0s2.300-1.100 3.500 0 2.300 1.100 3.500 0 2.300-1.100 3.500 0" class="bi-l" />
      <path d="M3 20.500h18" class="bi-l" />
    </>
  ),
  balloon: () => (
    <>
      <path d="M12 2.800c3.400 0 6 2.600 6 6.300 0 3.700-2.600 6.600-6 7-3.400-.4-6-3.300-6-7 0-3.700 2.600-6.300 6-6.300z" class="bi-l bi-f" />
      <path d="M12 16.100l-1.300 1.700h2.600z" class="bi-l" />
      <path d="M12 17.800c-1.300 1.300-1.300 2.400 0 3.500" class="bi-l" />
      <path d="M8.900 8c.3-1.200 1.100-2 2.200-2.400" class="bi-l bi-faint" />
    </>
  ),
  gift: () => (
    <>
      <path d="M4.500 11.200h15v8.300a1.200 1.200 0 0 1-1.200 1.200H5.700a1.200 1.200 0 0 1-1.200-1.200z" class="bi-l bi-f" />
      <rect x="3.200" y="7.800" width="17.600" height="3.400" rx="1" class="bi-l bi-f" />
      <path d="M12 7.800v12.900" class="bi-l" />
      <path d="M12 7.800C9.800 7.800 7.400 7 7.400 5.400c0-1.200 1.300-1.700 2.400-1.200C11.200 4.800 12 7.800 12 7.800zm0 0c2.200 0 4.600-.8 4.600-2.400 0-1.200-1.300-1.700-2.400-1.200C12.800 4.800 12 7.800 12 7.800z" class="bi-l" />
    </>
  ),
  party: () => (
    <>
      <path d="M4.200 20l3.700-11.300 7.600 7.600z" class="bi-l bi-f" />
      <path d="M6.600 14.600l4.800 4.800M8.200 11l5.400 5.400" class="bi-l bi-faint" />
      <path d="M13.200 5.400V3M16.800 7.200l1.600-1.600M18.200 11.200h2.500" class="bi-l" />
      <circle cx="19.600" cy="5.200" r=".8" class="bi-dot" />
      <circle cx="10.500" cy="4.400" r=".7" class="bi-dot" />
      <circle cx="20" cy="15.600" r=".7" class="bi-dot" />
    </>
  ),
  crown: () => (
    <>
      <path d="M4.200 17.800L3.200 8.800l5 4L12 5.600l3.800 7.200 5-4-1 9z" class="bi-l bi-f" />
      <path d="M5 20.600h14" class="bi-l" />
      <circle cx="12" cy="14.800" r=".8" class="bi-dot" />
      <circle cx="8" cy="15.200" r=".6" class="bi-dot" />
      <circle cx="16" cy="15.200" r=".6" class="bi-dot" />
    </>
  ),
  star: () => <path d="M12 3.200l2.600 5.500 6 .8-4.400 4.200 1.100 6-5.300-2.900-5.300 2.900 1.100-6L3.400 9.500l6-.8z" class="bi-l bi-f" />,
  heart: () => <path d="M12 20.200C5.200 15.100 3.500 11.700 3.500 9c0-2.500 1.900-4.200 4.100-4.200 1.700 0 3.200.9 4.400 2.700 1.200-1.800 2.700-2.700 4.400-2.700 2.200 0 4.100 1.700 4.100 4.200 0 2.700-1.700 6.100-8.500 11.200z" class="bi-l bi-f" />,
};
