// Background layer of every slide. One per template, each a different material: paper, torn letter sheet, soft boutique glow, soft pink glow, film, shapes.

export function Backdrop({ templateId }) {
  return (
    <div class={`backdrop backdrop-${templateId}`} aria-hidden="true">
      {templateId === 'editorial' && <EditorialRules />}
      {templateId === 'sweet' && <SweetGlow />}
      {templateId === 'luxe' && <LuxeLines />}
      {templateId === 'letter' && <LetterPaper />}
      {templateId === 'sweet' && <SweetGlow />}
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

// A torn sheet of handmade paper on a mottled desk, two lavender sprigs and a few drifting petals.
function LetterPaper() {
  return (
    <>
      <div class="sheet-shadow"><div class="sheet" style={{ clipPath: TORN_EDGE }} /></div>
      <Lavender className="sprig sprig-top" />
      <Lavender className="sprig sprig-bottom" />
      <div class="petals">{Array.from({ length: 9 }, (_, index) => <span key={index} style={{ left: `${(index * 43) % 94}%`, animationDelay: `${-index * 2.3}s`, animationDuration: `${15 + (index % 4) * 4}s` }} />)}</div>
    </>
  );
}

// Irregular outline: points along the four sides, each pushed inwards by a fixed pseudo-random number of pixels.
const TORN_EDGE = buildTornEdge();

function buildTornEdge() {
  const steps = 44;
  const jitter = (index) => (Math.abs(Math.sin(index * 127.1) * 43758.5453) % 1 * 7).toFixed(1);
  const at = (step) => `${((step / steps) * 100).toFixed(2)}%`;
  const range = Array.from({ length: steps }, (_, step) => step);
  const top = range.map((step) => `${at(step)} ${jitter(step)}px`);
  const right = range.map((step) => `calc(100% - ${jitter(step + steps)}px) ${at(step)}`);
  const bottom = range.map((step) => `${at(steps - step)} calc(100% - ${jitter(step + steps * 2)}px)`);
  const left = range.map((step) => `${jitter(step + steps * 3)}px ${at(steps - step)}`);
  return `polygon(${[...top, ...right, ...bottom, ...left].join(', ')})`;
}

function Lavender({ className }) {
  const stems = [{ path: 'M62 150C52 108 34 76 18 34', x: 18, y: 34, angle: -28 }, { path: 'M66 150C60 108 58 72 56 22', x: 56, y: 22, angle: -4 }];
  const buds = Array.from({ length: 14 }, (_, index) => {
    const side = index === 0 ? 0 : index % 2 ? -1 : 1;
    return { x: side * 4.5, y: index * 3.4 - 10, angle: side * 32, isDeep: index % 3 === 0 };
  });
  return (
    <svg class={className} viewBox="0 0 90 160" fill="none">
      {stems.map((stem) => (
        <g key={stem.path}>
          <path d={stem.path} stroke="#8a8a52" stroke-width="1.8" stroke-linecap="round" />
          <g transform={`translate(${stem.x} ${stem.y}) rotate(${stem.angle})`}>
            {buds.map((bud) => <ellipse key={bud.y} class={bud.isDeep ? 'bud bud-deep' : 'bud'} cx={bud.x} cy={bud.y} rx="3.2" ry="5.4" transform={`rotate(${bud.angle} ${bud.x} ${bud.y})`} />)}
          </g>
        </g>
      ))}
    </svg>
  );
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
