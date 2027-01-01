import { DurableObject, WorkerEntrypoint } from 'cloudflare:workers';

export { GameServer } from './games.js';

const DOMAIN = 'drjuliusjimenez.com';
const COOKIE = 'dj_visited';
const COOKIE_MAX_AGE = 400 * 24 * 60 * 60; // the longest browsers allow
const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|facebookexternalhit/i;

/** Holds the one visitor total for the whole domain. Being a single object, it never loses a simultaneous visit. */
export class VisitorCounter extends DurableObject {
  async count() {
    return (await this.ctx.storage.get('total')) ?? 0;
  }

  async add() {
    const total = (await this.count()) + 1;
    await this.ctx.storage.put('total', total);
    return total;
  }
}

/**
 * GET reads the total. POST also counts this browser, unless its cookie says it was counted before.
 * Every site on the domain (/, /ADAL, /board) can call it, and they share the cookie, so a person
 * who opens several of them is one visitor.
 */
async function visitors(request, env, url) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  }

  const counter = env.VISITORS.get(env.VISITORS.idFromName('site'));
  const headers = { 'Cache-Control': 'no-store' };
  // Test addresses (*.workers.dev) and other websites can read the total but not add to it.
  const countable =
    request.method === 'POST' &&
    (url.hostname === DOMAIN || url.hostname === `www.${DOMAIN}`) &&
    request.headers.get('Origin') === url.origin &&
    !BOTS.test(request.headers.get('User-Agent') ?? '');
  if (!countable) return Response.json({ visitors: await counter.count() }, { headers });

  const seen = (request.headers.get('Cookie') ?? '').split(/;\s*/).includes(`${COOKIE}=1`);
  const total = seen ? await counter.count() : await counter.add();
  headers['Set-Cookie'] =
    `${COOKIE}=1; Domain=${DOMAIN}; Path=/; Max-Age=${COOKIE_MAX_AGE}; Secure; HttpOnly; SameSite=Lax`;
  return Response.json({ visitors: total }, { headers });
}

/** Called by the LMS's Worker over its service binding. It has no web address, so nobody else can ask. */
export class ClassRanking extends WorkerEntrypoint {
  async ranking(board, ids) {
    return this.env.GAMES.get(this.env.GAMES.idFromName('games')).classRanking(board, ids);
  }

  /** Reported names, for the administrator. The LMS checks who is asking. */
  async reports() {
    return this.env.GAMES.get(this.env.GAMES.idFromName('games')).reports();
  }

  async decideReport(decision, id) {
    return this.env.GAMES.get(this.env.GAMES.idFromName('games')).decideReport(decision, id);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/visitors') return visitors(request, env, url);
    if (url.pathname.startsWith('/api/games/')) return env.GAMES.get(env.GAMES.idFromName('games')).fetch(request);
    return env.ASSETS.fetch(request);
  },
};
