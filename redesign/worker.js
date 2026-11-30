const csp = [
  "default-src 'self'",
  "img-src 'self' data: https://www.googletagmanager.com",
  "style-src 'self'",
  "script-src 'self' https://www.googletagmanager.com 'sha256-jYHg7tXSuuVUqjy+JeRT8vyG97+Spkw5IFHdQEBbmrw='",
  "connect-src 'self' https://www.googletagmanager.com https://www.google.com",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  'frame-src https://player.vimeo.com',
  "frame-ancestors 'none'",
].join('; ');

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    if (headers.get('Content-Type') === 'text/html') {
      headers.set('Content-Type', 'text/html; charset=utf-8');
    }
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Content-Security-Policy', csp);
    // Static asset HTML redirects are canonical URL redirects; keep them permanent.
    const status = response.status === 307 && headers.has('Location') ? 308 : response.status;
    return new Response(response.body, { status, headers });
  },
};
