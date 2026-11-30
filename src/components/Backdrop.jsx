// Background layer of every slide. One per template, each a different material: paper, gold frame, soft boutique glow, glass blobs, film, shapes.

export function Backdrop({ templateId }) {
  return (
    <div class={`backdrop backdrop-${templateId}`} aria-hidden="true">
      {templateId === 'editorial' && <EditorialRules />}
      {templateId === 'gold' && <GoldFrame />}
      {templateId === 'luxe' && <LuxeLines />}
      {templateId === 'dream' && <GlowBlobs />}
      {templateId === 'retro' && <FilmEdges />}
      {templateId === 'pop' && <PopShapes />}
      <div class="grain" />
    </div>
  );
}

function EditorialRules() {
  return <><i class="rule rule-left" /><i class="rule rule-right" /></>;
}

function GoldFrame() {
  const corners = ['tl', 'tr', 'br', 'bl'];
  return (
    <>
      <div class="frame frame-outer" />
      <div class="frame frame-inner" />
      {corners.map((corner) => (
        <svg key={corner} class={`corner corner-${corner}`} viewBox="0 0 90 90" fill="none" stroke="currentColor" stroke-width="1">
          <path d="M1 89V1h88" /><path d="M10 89V10h79" opacity=".5" /><path d="M1 1l16 16" /><circle cx="1" cy="1" r="3" fill="currentColor" />
        </svg>
      ))}
      <div class="dust">{Array.from({ length: 14 }, (_, index) => <span key={index} style={{ left: `${(index * 61) % 96}%`, animationDelay: `${-index * 1.7}s`, animationDuration: `${14 + (index % 5) * 3}s` }} />)}</div>
    </>
  );
}

function LuxeLines() {
  return <><i class="hairline hairline-top" /><i class="hairline hairline-bottom" /><i class="glow" /></>;
}

function GlowBlobs() {
  return <><i class="blob blob-1" /><i class="blob blob-2" /><i class="blob blob-3" /></>;
}

function FilmEdges() {
  return <><i class="film film-left" /><i class="film film-right" /><i class="vignette" /></>;
}

// Placed in percentages near the top and bottom edges, so they frame the text instead of sitting behind it.
function PopShapes() {
  const stroke = { fill: 'none', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  return (
    <div class="pop-shapes">
      <svg class="shape s-a" style={{ left: '4%', top: '5%' }} viewBox="0 0 80 80"><circle cx="40" cy="40" r="30" {...stroke} stroke="var(--accent)" /></svg>
      <svg class="shape s-b" style={{ left: '58%', top: '3%' }} viewBox="0 0 120 50"><path d="M8 30 q18 -26 36 0 t36 0 t32 0" {...stroke} stroke="var(--accent2)" /></svg>
      <svg class="shape s-g" style={{ left: '1%', top: '19%' }} viewBox="0 0 80 44"><path d="M10 38 a30 30 0 0 1 60 0z" {...stroke} fill="var(--accent)" stroke="var(--ink)" /></svg>
      <svg class="shape s-c" style={{ left: '80%', top: '74%' }} viewBox="0 0 90 90"><path d="M45 12 l34 62 h-68z" {...stroke} fill="var(--accent2)" stroke="var(--ink)" /></svg>
      <svg class="shape s-d" style={{ left: '5%', top: '78%' }} viewBox="0 0 60 60"><path d="M10 30 h40 M30 10 v40" {...stroke} stroke="var(--ink)" /></svg>
      <svg class="shape s-e" style={{ left: '84%', top: '88%' }} viewBox="0 0 70 70"><circle cx="35" cy="35" r="24" {...stroke} fill="var(--accent)" stroke="var(--ink)" /></svg>
      <svg class="shape s-f" style={{ left: '18%', top: '90%' }} viewBox="0 0 130 50"><path d="M8 32 q18 -26 36 0 t36 0 t36 0" {...stroke} stroke="var(--accent)" /></svg>
    </div>
  );
}
