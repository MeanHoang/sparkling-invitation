// Main drawing of the cover slide, one per event type. Inline SVG, no image files.

export function HeroArt({ type, candlesBlown }) {
  if (type === 'party') return <DiscoBall />;
  if (type === 'announcement') return <Megaphone />;
  if (type === 'wedding') return <Rings />;
  return <BirthdayCake candlesBlown={candlesBlown} />;
}

function BirthdayCake({ candlesBlown }) {
  const candlePositions = [70, 100, 130];
  return (
    <svg viewBox="0 0 200 230" class={`art ${candlesBlown ? 'candles-blown' : ''}`} aria-hidden="true">
      <ellipse cx="100" cy="214" rx="90" ry="10" fill="#000" opacity=".18" />
      <rect x="18" y="150" width="164" height="60" rx="14" fill="#ff8fab" />
      <rect x="36" y="104" width="128" height="52" rx="12" fill="#ffc2d1" />
      <rect x="36" y="104" width="128" height="12" rx="6" fill="#ffffff" />
      <g fill="#ffffff"><circle cx="52" cy="118" r="7" /><circle cx="80" cy="120" r="8" /><circle cx="108" cy="118" r="7" /><circle cx="136" cy="120" r="8" /><circle cx="154" cy="117" r="6" /></g>
      <g fill="#ffffff" opacity=".9"><circle cx="40" cy="168" r="6" /><circle cx="72" cy="176" r="6" /><circle cx="104" cy="168" r="6" /><circle cx="136" cy="176" r="6" /><circle cx="162" cy="168" r="6" /></g>
      {candlePositions.map((x) => (
        <g key={x}>
          <rect x={x - 4} y="74" width="8" height="30" rx="3" fill="#fff" />
          <rect x={x - 4} y="82" width="8" height="5" fill="#ff6b6b" />
          <rect x={x - 4} y="94" width="8" height="5" fill="#ff6b6b" />
          <path class="flame" d={`M${x} 72 q-8 -10 0 -22 q8 12 0 22z`} fill="#ffd43b" />
        </g>
      ))}
    </svg>
  );
}

function DiscoBall() {
  return (
    <svg viewBox="0 0 200 230" class="art" aria-hidden="true">
      <line x1="100" y1="0" x2="100" y2="52" stroke="#ffffff" stroke-opacity=".7" stroke-width="3" />
      <circle cx="100" cy="120" r="68" fill="#dfe6ea" />
      <g stroke="#9aa7b0" stroke-width="2" fill="none">
        <ellipse cx="100" cy="120" rx="68" ry="24" /><ellipse cx="100" cy="120" rx="68" ry="46" />
        <ellipse cx="100" cy="120" rx="24" ry="68" /><ellipse cx="100" cy="120" rx="46" ry="68" />
        <line x1="32" y1="120" x2="168" y2="120" />
      </g>
      <circle cx="76" cy="92" r="14" fill="#fff" opacity=".6" />
      <g class="twinkle" fill="#ffe066"><path d="M168 56l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" /><path d="M26 160l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /></g>
    </svg>
  );
}

function Megaphone() {
  return (
    <svg viewBox="0 0 200 230" class="art" aria-hidden="true">
      <path d="M52 92 L150 40 V170 L52 128z" fill="#ffd43b" />
      <rect x="22" y="90" width="38" height="40" rx="10" fill="#ff6b6b" />
      <rect x="56" y="128" width="22" height="50" rx="8" fill="#ff6b6b" transform="rotate(-12 56 128)" />
      <g class="twinkle" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"><path d="M166 80 q18 25 0 50" /><path d="M182 62 q32 43 0 86" /></g>
    </svg>
  );
}

function Rings() {
  return (
    <svg viewBox="0 0 200 230" class="art" aria-hidden="true">
      <circle cx="78" cy="130" r="52" fill="none" stroke="#d9b45a" stroke-width="11" />
      <circle cx="122" cy="130" r="52" fill="none" stroke="#f3d98b" stroke-width="11" />
      <path d="M100 52 l14 -16 l14 16 l-14 22z" fill="#a5d8ff" stroke="#ffffff" stroke-width="3" />
      <g class="twinkle" fill="#ffffff"><path d="M30 60l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /><path d="M170 190l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /></g>
    </svg>
  );
}
