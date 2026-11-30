// Canvas confetti burst. One engine per canvas; pieces fall with gravity and are dropped when off screen.

const FALLBACK_COLORS = ['#ffffff', '#ffd43b', '#ff4d6d'];

export function createConfetti(canvas) {
  const context = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pieces = [];
  let frameId = 0;

  function resize() {
    canvas.width = canvas.clientWidth * Math.min(2, window.devicePixelRatio || 1);
    canvas.height = canvas.clientHeight * Math.min(2, window.devicePixelRatio || 1);
  }
  resize();
  window.addEventListener('resize', resize);

  // colors: the invitation's own palette, so the confetti matches the design instead of rainbow.
  function burst(x, y, count, colors = FALLBACK_COLORS) {
    if (reduceMotion) return;
    const pixelRatio = canvas.width / Math.max(1, canvas.clientWidth);
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (4 + Math.random() * 9) * pixelRatio;
      pieces.push({
        x: x * pixelRatio,
        y: y * pixelRatio,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed - 6 * pixelRatio,
        size: (6 + Math.random() * 7) * pixelRatio,
        rotation: Math.random() * 6,
        spin: (Math.random() - 0.5) * 0.4,
        color: colors[index % colors.length],
        isRound: index % 4 === 0,
        gravity: 0.22 * pixelRatio,
      });
    }
    if (!frameId) frameId = requestAnimationFrame(drawFrame);
  }

  function drawFrame() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((piece) => {
      piece.velocityY += piece.gravity;
      piece.velocityX *= 0.99;
      piece.x += piece.velocityX;
      piece.y += piece.velocityY;
      piece.rotation += piece.spin;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      if (piece.isRound) {
        context.beginPath();
        context.arc(0, 0, piece.size / 3, 0, Math.PI * 2);
        context.fill();
      } else {
        context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      }
      context.restore();
    });
    pieces = pieces.filter((piece) => piece.y < canvas.height + 30);
    frameId = pieces.length ? requestAnimationFrame(drawFrame) : 0;
    if (!pieces.length) context.clearRect(0, 0, canvas.width, canvas.height);
  }

  function destroy() {
    cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resize);
  }

  return { burst, destroy };
}
