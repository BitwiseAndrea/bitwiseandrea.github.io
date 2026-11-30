// maps-worker.js
// -----------------------------------------------------------------------------
// Cloudflare Worker for maps.bitwiseandrea.com: serves the Oklahoma Land Maps
// page from the site, with maps.bitwiseandrea.com staying in the address bar.
// GitHub Pages serves one domain per repo, so this fetches from www and passes
// the response through. Nothing to redeploy when the site changes.
//
//   maps.bitwiseandrea.com/             -> the land-maps page (?code=… kept)
//   /assets/…, /projects/oklahoma-land-maps/…, files like /icon.png
//                                       -> fetched from www as they are
//   anything else (/projects, /about…)  -> redirected to www, where it lives
//
// Deploy: Cloudflare dashboard -> Workers & Pages -> Create -> Worker, paste
// this, then add the route maps.bitwiseandrea.com/* (needs a proxied DNS
// record for `maps`).

const SITE = 'https://www.bitwiseandrea.com';
const PAGE = '/projects/oklahoma-land-maps/';
const FILE = /\.[a-z0-9]{2,5}$/i;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = url.pathname;
    if (path === '/' || path === '/index.html') path = PAGE;
    else if (!(path.startsWith('/assets/') || path.startsWith(PAGE) || FILE.test(path))) {
      return Response.redirect(SITE + url.pathname + url.search, 301);
    }
    const upstream = await fetch(SITE + path + url.search, {
      method: request.method,
      headers: { accept: request.headers.get('accept') || '*/*' },
      redirect: 'follow',
    });
    return new Response(upstream.body, upstream);
  },
};
