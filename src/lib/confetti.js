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
  // style: 'confetti' (default) | 'petals' (soft, drifting) | 'sparks' (rising glints) | 'shapes' (chunky, bouncy) | 'bubbles' (rising rings)
  function burst(x, y, count, colors = FALLBACK_COLORS, style = 'confetti') {
    if (reduceMotion) return;
    const pixelRatio = canvas.width / Math.max(1, canvas.clientWidth);
    if (style !== 'confetti') {
      burstStyled(x * pixelRatio, y * pixelRatio, count, colors, style, pixelRatio);
      return;
    }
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

  function burstStyled(x, y, count, colors, style, pixelRatio) {
    for (let index = 0; index < count; index++) {
      const angle = Math.random() * Math.PI * 2;
      const color = colors[index % colors.length];
      const base = { x, y, color, rotation: Math.random() * 6, style, age: 0, sway: Math.random() * 6 };
      if (style === 'petals') {
        const speed = (2 + Math.random() * 6) * pixelRatio;
        pieces.push({ ...base, velocityX: Math.cos(angle) * speed, velocityY: Math.sin(angle) * speed - 5 * pixelRatio, size: (10 + Math.random() * 10) * pixelRatio, spin: (Math.random() - 0.5) * 0.12, gravity: 0.07 * pixelRatio, life: 190 });
      } else if (style === 'sparks') {
        const speed = (1.5 + Math.random() * 7) * pixelRatio;
        pieces.push({ ...base, velocityX: Math.cos(angle) * speed, velocityY: Math.sin(angle) * speed - 4 * pixelRatio, size: (3 + Math.random() * 6) * pixelRatio, spin: 0.05, gravity: -0.02 * pixelRatio, life: 120 + Math.random() * 60 });
      } else if (style === 'bubbles') {
        pieces.push({ ...base, velocityX: Math.cos(angle) * (1 + Math.random() * 3) * pixelRatio, velocityY: -(2 + Math.random() * 5) * pixelRatio, size: (14 + Math.random() * 26) * pixelRatio, spin: 0, gravity: -0.015 * pixelRatio, life: 170 });
      } else {
        const speed = (5 + Math.random() * 9) * pixelRatio;
        pieces.push({ ...base, velocityX: Math.cos(angle) * speed, velocityY: Math.sin(angle) * speed - 8 * pixelRatio, size: (14 + Math.random() * 14) * pixelRatio, spin: (Math.random() - 0.5) * 0.3, gravity: 0.3 * pixelRatio, life: 200, shape: index % 3 });
      }
    }
    if (!frameId) frameId = requestAnimationFrame(drawFrame);
  }

  function drawStyledPiece(piece) {
    const fade = Math.max(0, Math.min(1, (piece.life - piece.age) / 50));
    context.globalAlpha = piece.style === 'shapes' ? 1 : fade * (piece.style === 'bubbles' ? 0.8 : 0.95);
    context.fillStyle = piece.color;
    context.strokeStyle = piece.color;
    if (piece.style === 'petals') {
      context.beginPath();
      context.ellipse(0, 0, piece.size / 2, piece.size / 4.2, 0, 0, Math.PI * 2);
      context.fill();
    } else if (piece.style === 'sparks') {
      const flicker = 0.6 + 0.4 * Math.sin(piece.age * 0.3 + piece.sway);
      context.rotate(Math.PI / 4);
      context.fillRect(-piece.size * flicker / 2, -piece.size * flicker / 2, piece.size * flicker, piece.size * flicker);
    } else if (piece.style === 'bubbles') {
      context.lineWidth = Math.max(1.5, piece.size / 10);
      context.beginPath();
      context.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
      context.stroke();
    } else {
      context.lineWidth = piece.size / 5;
      context.strokeStyle = '#14122b';
      context.beginPath();
      if (piece.shape === 0) context.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
      else if (piece.shape === 1) context.rect(-piece.size / 2, -piece.size / 2, piece.size, piece.size);
      else { context.moveTo(0, -piece.size / 2); context.lineTo(piece.size / 2, piece.size / 2); context.lineTo(-piece.size / 2, piece.size / 2); context.closePath(); }
      context.fill();
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function drawFrame() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((piece) => {
      if (piece.style) {
        piece.age += 1;
        piece.velocityY += piece.gravity;
        piece.velocityX = piece.velocityX * 0.985 + (piece.style === 'petals' ? Math.sin(piece.age * 0.06 + piece.sway) * 0.15 : 0);
        piece.x += piece.velocityX;
        piece.y += piece.velocityY;
        piece.rotation += piece.spin;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        drawStyledPiece(piece);
        context.restore();
        return;
      }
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
    pieces = pieces.filter((piece) => piece.y < canvas.height + 30 && piece.y > -120 && (!piece.style || piece.age < piece.life));
    frameId = pieces.length ? requestAnimationFrame(drawFrame) : 0;
    if (!pieces.length) context.clearRect(0, 0, canvas.width, canvas.height);
  }

  function destroy() {
    cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resize);
  }

  return { burst, destroy };
}
