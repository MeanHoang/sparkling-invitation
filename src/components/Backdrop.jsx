// Background layer of every slide. One per template, each a different material: paper, soft pink glow, soft boutique glow, glass blobs, film, shapes.

export function Backdrop({ templateId }) {
  return (
    <div class={`backdrop backdrop-${templateId}`} aria-hidden="true">
      {templateId === 'editorial' && <EditorialRules />}
      {templateId === 'sweet' && <SweetGlow />}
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

// Soft pink glow with a faint grid, and a few flowers, sparkles and hearts floating up.
const SWEET_MARKS = ['✿︎', '✦︎', '♥︎', '✿︎', '✦︎', '♥︎', '✦︎', '✿︎', '♥︎', '✦︎'];

export function SweetFloaters() {
  return (
    <div class="floaters">
      {SWEET_MARKS.map((mark, index) => (
        <span key={index} style={{ left: `${(index * 37 + 6) % 94}%`, fontSize: `${12 + (index % 4) * 6}px`, animationDelay: `${-index * 1.9}s`, animationDuration: `${12 + (index % 5) * 3}s` }}>{mark}</span>
      ))}
    </div>
  );
}

function SweetGlow() {
  return (
    <>
      <i class="glow glow-1" /><i class="glow glow-2" /><i class="grid" />
      <SweetFloaters />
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
