// Background decoration behind the slides, chosen by the template: balloons, sparkles, or small confetti dots.

export function Decor({ template }) {
  if (template.decor === 'balloons' && template.balloons.length) return <Balloons colors={template.balloons} />;
  if (template.decor === 'sparkles') return <Sparkles />;
  if (template.decor === 'confetti-dots') return <ConfettiDots colors={template.balloons} />;
  return null;
}

function Balloons({ colors }) {
  const balloons = Array.from({ length: 9 }, (_, index) => ({
    color: colors[index % colors.length],
    left: [2, 88, 9, 93, 5, 85, 12, 90, 1][index],
    duration: 16 + (index % 5) * 3,
    delay: -((index * 2.3) % 14),
    size: 28 + (index % 3) * 10,
  }));
  return (
    <div class="decor" aria-hidden="true">
      {balloons.map((balloon, index) => (
        <svg key={index} class="balloon" viewBox="0 0 40 62" style={{ left: `${balloon.left}%`, width: `${balloon.size}px`, animationDuration: `${balloon.duration}s`, animationDelay: `${balloon.delay}s` }}>
          <ellipse cx="20" cy="22" rx="16" ry="20" fill={balloon.color} />
          <ellipse cx="14" cy="14" rx="4" ry="6" fill="#fff" opacity=".35" />
          <path d="M20 42 l-3 5 h6z" fill={balloon.color} />
          <path d="M20 47 q-6 6 0 14" stroke="#ffffff" stroke-opacity=".6" fill="none" />
        </svg>
      ))}
    </div>
  );
}

function Sparkles() {
  const sparkles = Array.from({ length: 16 }, (_, index) => ({
    left: (index * 53) % 96,
    top: (index * 37) % 92,
    size: 10 + (index % 4) * 6,
    delay: -((index * 0.7) % 4),
  }));
  return (
    <div class="decor" aria-hidden="true">
      {sparkles.map((sparkle, index) => (
        <svg key={index} class="sparkle" viewBox="0 0 24 24" style={{ left: `${sparkle.left}%`, top: `${sparkle.top}%`, width: `${sparkle.size}px`, animationDelay: `${sparkle.delay}s` }}>
          <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

function ConfettiDots({ colors }) {
  const dots = Array.from({ length: 22 }, (_, index) => ({
    color: colors[index % colors.length],
    left: (index * 47) % 98,
    top: (index * 29) % 94,
    size: 6 + (index % 3) * 4,
  }));
  return (
    <div class="decor" aria-hidden="true">
      {dots.map((dot, index) => (
        <span key={index} class="dot" style={{ left: `${dot.left}%`, top: `${dot.top}%`, width: `${dot.size}px`, height: `${dot.size}px`, background: dot.color }} />
      ))}
    </div>
  );
}
