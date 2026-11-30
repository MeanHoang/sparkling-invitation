// Vercel entry point: every /api/* request is rewritten here (see vercel.json) and handled by the same code as local development.
import { handleApiRequest } from '../server/api.js';

export default async function handler(request, response) {
  const handled = await handleApiRequest(request, response);
  if (handled) return;
  response.statusCode = 404;
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ error: 'Not found' }));
}

export const config = { maxDuration: 30 };
