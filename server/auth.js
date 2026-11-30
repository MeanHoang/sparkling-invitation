// The one shared management code (no accounts). Set ADMIN_CODE in the environment to turn the gate on.
// With no ADMIN_CODE (local development) everything is open, as before.
import crypto from 'node:crypto';

export function isAdminCodeRequired() {
  return Boolean(process.env.ADMIN_CODE);
}

export function isAdminAllowed(request) {
  const requiredCode = process.env.ADMIN_CODE;
  if (!requiredCode) return true;
  const givenCode = String(request.headers['x-admin-code'] || '');
  // Hash both sides first so the comparison takes the same time whatever was typed.
  const givenHash = crypto.createHash('sha256').update(givenCode).digest();
  const requiredHash = crypto.createHash('sha256').update(requiredCode).digest();
  return crypto.timingSafeEqual(givenHash, requiredHash);
}

// Behind Vercel the real visitor is in x-forwarded-for; locally it is the socket address.
export function getClientAddress(request) {
  const forwarded = String(request.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || (request.socket && request.socket.remoteAddress) || 'unknown';
}
