import { DurableObject } from 'cloudflare:workers';
import { newGame, play, starsFor } from '../src/games/basin-blocks/engine.ts';
import { LEVELS } from '../src/games/basin-blocks/levels.ts';
import { addDays, checkGuess, dailyGame, starsForLadder, today } from '../src/games/word-ladder/engine.ts';
import { MAX_MOVES, WORD_GAMES, dailyRound, play as playWords } from '../src/games/words/engine.ts';
import { DAILY_WORTH } from '../src/games/word-ladder/worth.ts';
import { GOOGLE_CLIENT_ID } from '../src/games/google.ts';
import { verifyGoogleToken } from './google.js';
import { ClassLadder, GUEST_DAYS } from './ladder.js';
import { Moderation, RULES } from './moderation.js';
import { Refusal } from './refusal.js';

const COOKIE = 'games_session';
const GUEST_COOKIE = 'ladder_guest';
const SESSION_DAYS = 90;
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const TOP = 50;
/** Placements checked per request. Small batches stay inside the free plan's 10 ms of processing. */
const BATCH = 30;
const NAME = /^[\p{L}\p{N}][\p{L}\p{N} _.-]{1,18}[\p{L}\p{N}]$/u;
const RESERVED = /admin|moderator|official|julius|jimenez/i;
const HEX_256 = /^[0-9a-f]{64}$/;

const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const random = (bytes) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
const sha256 = async (text) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))));
const cleanName = (name) => String(name ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ');

/** The Monday that starts the current week, Philippine time. */
function week(now = Date.now()) {
  const local = new Date(now + 8 * HOUR);
  return new Date(local.getTime() - ((local.getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10);
}

/** Player accounts and rankings. One object holds them all. */
export class GameServer extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    const starsExist = this.one("SELECT 1 FROM sqlite_master WHERE name = 'ladder_stars'");
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS players (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE,
        salt TEXT NOT NULL, password TEXT NOT NULL, recovery TEXT NOT NULL, created INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, player INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS endless (
        player INTEGER NOT NULL, week TEXT NOT NULL, score INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (player, week));
      CREATE TABLE IF NOT EXISTS levels (
        player INTEGER NOT NULL, level INTEGER NOT NULL, stars INTEGER NOT NULL, pieces INTEGER NOT NULL, at INTEGER NOT NULL,
        PRIMARY KEY (player, level));
      CREATE TABLE IF NOT EXISTS replays (player INTEGER NOT NULL, level INTEGER NOT NULL, game TEXT NOT NULL, PRIMARY KEY (player, level));
      CREATE TABLE IF NOT EXISTS ladder_stars (
        player INTEGER NOT NULL, game TEXT NOT NULL, day TEXT NOT NULL, stars INTEGER NOT NULL, at INTEGER NOT NULL,
        PRIMARY KEY (player, game, day));
      CREATE TABLE IF NOT EXISTS dailies (day TEXT PRIMARY KEY, first TEXT NOT NULL, target TEXT NOT NULL, par INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
    `);
    // The LMS's random ID for players who sign in from there. They have no password here.
    if (!this.one("SELECT 1 FROM pragma_table_info('players') WHERE name = 'adal'")) {
      this.sql.exec('ALTER TABLE players ADD COLUMN adal TEXT');
    }
    this.sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS players_adal ON players (adal)');
    // A hash of the Google account ID, for players who joined with Google or linked it. Never the email or real name.
    if (!this.one("SELECT 1 FROM pragma_table_info('players') WHERE name = 'google'")) {
      this.sql.exec('ALTER TABLE players ADD COLUMN google TEXT');
    }
    this.sql.exec('CREATE UNIQUE INDEX IF NOT EXISTS players_google ON players (google)');
    this.ladder = new ClassLadder(this);
    this.moderation = new Moderation(this);
    // Class ladders solved before they earned stars count too.
    if (!starsExist) this.ladder.award();
  }

  /** Wakes up to erase class ladder guests whose time is up. */
  async alarm() {
    await this.ladder.purge();
    this.moderation.sweep();
  }

  one(query, ...values) {
    return this.sql.exec(query, ...values).toArray()[0] ?? null;
  }

  /** Counts an attempt and refuses once there are too many in the period. */
  limit(key, max, period) {
    const now = Date.now();
    this.sql.exec('DELETE FROM attempts WHERE until < ?', now);
    const { count } = this.one(
      'INSERT INTO attempts VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET count = count + 1 RETURNING count', key, now + period);
    if (count > max) throw new Refusal(429, 'Too many attempts. Please wait a while and try again.');
  }

  async fetch(request) {
    const url = new URL(request.url);
    const action = url.pathname.slice('/api/games/'.length);
    try {
      const token = /(?:^|;\s*)games_session=([0-9a-f]{64})/.exec(request.headers.get('Cookie') ?? '')?.[1];
      const tokenHash = token && (await sha256(token));
      const player = tokenHash
        ? this.one('SELECT p.* FROM sessions s JOIN players p ON p.id = s.player WHERE s.token = ? AND s.expires > ?', tokenHash, Date.now())
        : null;
      const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
      const guestToken = /(?:^|;\s*)ladder_guest=([0-9a-f]{64})/.exec(request.headers.get('Cookie') ?? '')?.[1];
      const who = { player, guest: guestToken ? await sha256(guestToken) : null, ip };

      if (request.method === 'GET') {
        if (action === 'ladder/mine') return this.reply(this.ladder.mine(who));
        if (action === 'ladder/class') return this.reply(this.ladder.view(url.searchParams.get('code'), who));
        if (action === 'me') return this.reply({ player: player && this.profile(player) });
        if (action === 'ranking') return this.reply(this.ranking(url.searchParams.get('board'), player));
        throw new Refusal(404, 'Not found.');
      }
      if (request.method !== 'POST') throw new Refusal(405, 'Not allowed.');
      // Only this site's own pages may change anything.
      if (request.headers.get('Origin') !== url.origin) throw new Refusal(403, 'Not allowed from another site.');
      const text = await request.text();
      if (text.length > 4000) throw new Refusal(413, 'Too large.');
      let body;
      try {
        body = JSON.parse(text || '{}') ?? {};
      } catch {
        throw new Refusal(400, 'Not readable.');
      }

      if (action === 'report') return this.reply(this.moderation.report(body, who));
      // Someone suspended can still sign in, to delete the account. Signed out, they can play as a guest.
      if (player?.suspended && !['logout', 'delete'].includes(action)) {
        throw new Refusal(403, 'This player account is suspended. You can sign out, or delete the account.');
      }
      if (action.startsWith('ladder/')) return await this.classLadder(action.slice('ladder/'.length), body, who, guestToken);
      if (action === 'register') return await this.register(body, ip);
      if (action === 'adal') return await this.adal(body);
      if (action === 'google') return await this.google(body, ip);
      if (action === 'login') return await this.login(body, ip);
      if (action === 'recover') return await this.recover(body, ip);
      if (action === 'logout') {
        if (tokenHash) this.sql.exec('DELETE FROM sessions WHERE token = ?', tokenHash);
        return this.reply({ player: null }, '');
      }
      if (!player) throw new Refusal(401, 'Please sign in again.');
      if (action === 'agree') {
        this.moderation.agree(body, player);
        return this.reply({ player: this.profile(this.one('SELECT * FROM players WHERE id = ?', player.id)) });
      }
      if (action === 'rename') return await this.rename(body, player, ip);
      if (action === 'link') return await this.link(body, player, ip);
      if (action === 'run') return this.reply(this.run(body, player));
      if (action === 'daily') return this.reply(this.daily(body, player));
      if (action === 'words') return this.reply(this.words(body, player));
      if (action === 'delete') {
        this.limit(`login:${ip}:${player.key}`, 10, HOUR / 4);
        if (body.credential !== undefined) {
          if ((await this.googleId(body, ip)) !== player.google) throw new Refusal(403, 'Choose the Google account you play with, then try again.');
        } else if (player.adal) {
          if ((await this.redeem(body.pass)) !== player.adal) throw new Refusal(403, 'Sign in to ADAL with the account you play with, then try again.');
        } else if (!(await this.matches(player, body.password))) throw new Refusal(403, 'That password is not right.');
        for (const table of ['sessions', 'endless', 'levels', 'replays', 'ladder_stars']) this.sql.exec(`DELETE FROM ${table} WHERE player = ?`, player.id);
        this.ladder.forgetPlayer(player.id);
        this.sql.exec('DELETE FROM players WHERE id = ?', player.id);
        this.moderation.sweep();
        return this.reply({ player: null }, '');
      }
      throw new Refusal(404, 'Not found.');
    } catch (error) {
      if (error instanceof Refusal) return this.reply({ error: error.message }, undefined, error.status);
      throw error;
    }
  }

  /** Changes to a class word ladder, which guests can make too. They are known by a cookie of their own. */
  async classLadder(action, body, who, guestToken) {
    if (action === 'join') {
      const token = guestToken ?? random(32);
      const view = await this.ladder.join(body, who, await sha256(token));
      return this.guestCookie(this.reply(view), who.player ? undefined : token);
    }
    if (action === 'keep') return this.guestCookie(this.reply(this.ladder.keep(who)), '');
    if (action === 'forget') return this.guestCookie(this.reply({}), '');
    if (!['create', 'draw', 'play', 'undo', 'hint', 'remove', 'unblock', 'delete'].includes(action)) throw new Refusal(404, 'Not found.');
    return this.reply(this.ladder[action](body, who));
  }

  guestCookie(response, token) {
    if (token !== undefined) {
      response.headers.append('Set-Cookie',
        `${GUEST_COOKIE}=${token}; Path=/api/games; Max-Age=${token ? GUEST_DAYS * 86400 : 0}; Secure; HttpOnly; SameSite=Strict`);
    }
    return response;
  }

  /** `token` sets the session cookie; an empty one clears it. */
  reply(data, token, status = 200) {
    const headers = { 'Cache-Control': 'no-store' };
    if (token !== undefined) {
      headers['Set-Cookie'] =
        `${COOKIE}=${token}; Path=/api/games; Max-Age=${token ? SESSION_DAYS * 86400 : 0}; Secure; HttpOnly; SameSite=Strict`;
    }
    return Response.json(data, { status, headers });
  }

  // The browser stretches the password (PBKDF2, see src/games/account.ts) and sends only the result, so this
  // server never sees the password. The result is hashed again here, so a stolen table cannot be used to sign in.
  async matches(player, password) {
    return HEX_256.test(password) && (await sha256(player.salt + password)) === player.password;
  }

  async signIn(player, extra = {}) {
    const token = random(32);
    const now = Date.now();
    this.sql.exec('DELETE FROM sessions WHERE expires < ?', now);
    this.sql.exec('INSERT INTO sessions VALUES (?, ?, ?)', await sha256(token), player.id, now + SESSION_DAYS * DAY);
    return this.reply({ player: this.profile(player), ...extra }, token);
  }

  async credentials(password) {
    if (!HEX_256.test(password)) throw new Refusal(400, 'Not readable.');
    const salt = random(16);
    const code = random(10).toUpperCase().match(/.{5}/g).join('-');
    return { salt, password: await sha256(salt + password), code, recovery: await sha256(salt + code) };
  }

  /** Asks the LMS who a one-time pass belongs to. The answer is a random ID, never a name or an email. */
  async redeem(pass) {
    if (!HEX_256.test(pass)) throw new Refusal(400, 'Not readable.');
    const response = await this.env.ADAL.fetch('https://drjuliusjimenez.com/ADAL/api/games/redeem', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pass }),
    }).catch(() => null);
    const data = await response?.json().catch(() => null);
    if (response?.status === 403) throw new Refusal(403, 'The ADAL sign-in has expired. Please try again.');
    if (!response?.ok || !/^[0-9a-f]{32}$/.test(data?.id)) throw new Refusal(503, 'ADAL cannot be reached right now. Please try again later.');
    return data.id;
  }

  /** Signs in from the LMS. The first time, the player also chooses a name. */
  async adal(body) {
    const id = await this.redeem(body.pass);
    const known = this.one('SELECT * FROM players WHERE adal = ?', id);
    if (known) return this.signIn(known);
    if (body.name === undefined) return this.reply({ player: null, chooseName: true });
    this.moderation.agree(body, null);
    const name = this.newName(body.name);
    const player = this.one(
      "INSERT INTO players (name, key, salt, password, recovery, created, adal, rules) VALUES (?, ?, '', '', '', ?, ?, ?) ON CONFLICT DO NOTHING RETURNING *",
      name, name.toLowerCase(), Date.now(), id, RULES);
    if (!player) throw new Refusal(409, 'That name is taken. Please choose another.');
    return this.signIn(player);
  }

  /** Who a Google sign-in belongs to, as a hash of Google's ID for them. */
  async googleId(body, ip) {
    this.limit(`google:${ip}`, 500, HOUR);
    let claims;
    try {
      claims = await verifyGoogleToken(String(body.credential ?? ''), GOOGLE_CLIENT_ID);
    } catch {
      throw new Refusal(503, 'Google cannot be reached right now. Please try again later.');
    }
    if (!claims) throw new Refusal(403, 'The Google sign-in has expired. Please try again.');
    return sha256(`google:${claims.sub}`);
  }

  /** Signs in with any Google account. The first time, the player also chooses a name. */
  async google(body, ip) {
    const id = await this.googleId(body, ip);
    const known = this.one('SELECT * FROM players WHERE google = ?', id);
    if (known) return this.signIn(known);
    if (body.name === undefined) return this.reply({ player: null, chooseName: true });
    this.moderation.agree(body, null);
    const name = this.newName(body.name);
    this.limit(`register:${ip}`, 100, DAY);
    const player = this.one(
      "INSERT INTO players (name, key, salt, password, recovery, created, google, rules) VALUES (?, ?, '', '', '', ?, ?, ?) ON CONFLICT DO NOTHING RETURNING *",
      name, name.toLowerCase(), Date.now(), id, RULES);
    if (!player) throw new Refusal(409, 'That name is taken. Please choose another.');
    return this.signIn(player);
  }

  /** Lets a signed-in player also sign in with Google from now on. */
  async link(body, player, ip) {
    const id = await this.googleId(body, ip);
    const owner = this.one('SELECT id FROM players WHERE google = ?', id);
    if (owner && owner.id !== player.id) throw new Refusal(409, 'That Google account already belongs to another player.');
    const linked = this.one('UPDATE players SET google = ? WHERE id = ? AND (google IS NULL OR google = ?) RETURNING *', id, player.id, id);
    if (!linked) throw new Refusal(409, 'This player is already linked to a different Google account.');
    return this.reply({ player: this.profile(linked) });
  }

  newName(value) {
    const name = cleanName(value);
    if (name.includes('@')) throw new Refusal(400, 'Choose a nickname, not an email address. Everyone can see it.');
    if (!NAME.test(name)) throw new Refusal(400, 'Use 3 to 20 letters or numbers. Spaces, dots and dashes are fine in between.');
    if (RESERVED.test(name)) throw new Refusal(400, 'That name is reserved. Please choose another.');
    if (this.moderation.unavailable(name.toLowerCase())) throw new Refusal(409, 'That name is taken. Please choose another.');
    return name;
  }

  /**
   * A new nickname, for a player whose old one the administrator replaced. The password is stretched with the
   * name (src/games/account.ts), so one that has a password sends both the old and the new result.
   */
  async rename(body, player, ip) {
    if (!player.replaced) throw new Refusal(403, 'Your name cannot be changed.');
    this.moderation.agree(body, player);
    const name = this.newName(body.name);
    let password = player.password;
    if (password) {
      this.limit(`login:${ip}:${player.key}`, 10, HOUR / 4);
      if (!(await this.matches(player, body.password))) throw new Refusal(403, 'That password is not right.');
      if (!HEX_256.test(body.newPassword)) throw new Refusal(400, 'Not readable.');
      password = await sha256(player.salt + body.newPassword);
    }
    // Hashing lets other requests in, so the name is checked again by the table itself.
    const key = name.toLowerCase();
    if (this.moderation.unavailable(key)) throw new Refusal(409, 'That name is taken. Please choose another.');
    const next = this.one(
      'UPDATE players SET name = ?, key = ?, password = ?, shown = NULL, replaced = NULL WHERE id = ? RETURNING *', name, key, password, player.id);
    this.moderation.sweep();
    return this.reply({ player: this.profile(next) });
  }

  async register(body, ip) {
    this.moderation.agree(body, null);
    const name = this.newName(body.name);
    // Generous, because a whole class can share one internet address.
    this.limit(`register:${ip}`, 100, DAY);
    const c = await this.credentials(body.password);
    const player = this.one(
      'INSERT INTO players (name, key, salt, password, recovery, created, rules) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (key) DO NOTHING RETURNING *',
      name, name.toLowerCase(), c.salt, c.password, c.recovery, Date.now(), RULES);
    if (!player) throw new Refusal(409, 'That name is taken. Please choose another.');
    return this.signIn(player, { recovery: c.code });
  }

  find(body, ip) {
    const key = cleanName(body.name).toLowerCase();
    this.limit(`login:${ip}:${key}`, 10, HOUR / 4);
    this.limit(`login:${key}`, 100, HOUR);
    return this.one('SELECT * FROM players WHERE key = ?', key);
  }

  async login(body, ip) {
    const player = this.find(body, ip);
    // Names are public (rankings, and registering says when one is taken), so this gives nothing away.
    if (!player) throw new Refusal(403, 'No player has that name. Check the spelling, or create a free account.');
    if (!player.password) throw new Refusal(403, `This player has no password. Use the ${player.adal ? 'ADAL' : 'Google'} button to sign in.`);
    if (!(await this.matches(player, body.password))) {
      throw new Refusal(403, `That password is not right. Capital and small letters count.${player.google ? ' You can also use the Google button.' : ''}`);
    }
    return this.signIn(player);
  }

  async recover(body, ip) {
    const player = this.find(body, ip);
    const letters = String(body.recovery ?? '').toUpperCase().replace(/[^0-9A-F]/g, '');
    const code = letters.match(/.{1,5}/g)?.join('-') ?? '';
    if (!player?.password || (await sha256(player.salt + code)) !== player.recovery) {
      throw new Refusal(403, 'That name and recovery code do not match.');
    }
    const c = await this.credentials(body.password);
    this.sql.exec('UPDATE players SET salt = ?, password = ?, recovery = ? WHERE id = ?', c.salt, c.password, c.recovery, player.id);
    this.sql.exec('DELETE FROM sessions WHERE player = ?', player.id);
    return this.signIn(player, { recovery: c.code });
  }

  profile(player) {
    const stars = LEVELS.map(() => 0);
    for (const row of this.sql.exec('SELECT level, stars FROM levels WHERE player = ?', player.id)) {
      if (row.level < stars.length) stars[row.level] = row.stars;
    }
    const best = this.one('SELECT MAX(score) AS score FROM endless WHERE player = ?', player.id);
    // signIn: the name their password goes with, which differs from the one shown while a replaced name waits for a new one.
    const standing = { id: player.id, signIn: player.key, rules: player.rules >= RULES, rename: !!player.replaced, suspended: !!player.suspended };
    return { ...standing, name: player.name, stars, bestEndless: best?.score ?? 0, adal: !!player.adal, google: !!player.google, password: !!player.password, ranks: { levels: this.rank('levels', player), endless: this.rank('all', player) } };
  }

  /**
   * Replays the next placements of a game and records what it earns. The score always comes from the replay,
   * never from the browser. `from` is how many placements were sent before; 0 starts over.
   */
  run(body, player) {
    this.limit(`run:${player.id}`, 3000, HOUR);
    const { level, seed, from, moves } = body;
    const valid =
      (level === null || (Number.isInteger(level) && level >= 0 && level < LEVELS.length)) &&
      Number.isInteger(seed) && seed >= 0 && seed < 2 ** 32 && Number.isInteger(from) && from >= 0 &&
      Array.isArray(moves) && moves.length > 0 && moves.length <= BATCH &&
      moves.every((m) => Number.isInteger(m) && m >= 0 && m < 3 * 64);
    if (!valid) throw new Refusal(400, 'Not readable.');

    const slot = level ?? -1;
    let game;
    if (from === 0) game = { ...newGame(level, seed), moves: null };
    else {
      const saved = this.one('SELECT game FROM replays WHERE player = ? AND level = ?', player.id, slot);
      game = saved && JSON.parse(saved.game);
      if (!game || game.seed !== seed || game.placed !== from) throw new Refusal(409, 'Out of step. Send the game from the start.');
    }
    for (const m of moves) {
      const move = play(game, Math.floor(m / 64), Math.floor((m % 64) / 8), m % 8);
      if (!move) throw new Refusal(422, 'This game does not follow the rules.');
      game = move.game;
    }

    if (game.status === 'playing') {
      this.sql.exec('INSERT OR REPLACE INTO replays VALUES (?, ?, ?)', player.id, slot, JSON.stringify(game));
    } else {
      this.sql.exec('DELETE FROM replays WHERE player = ? AND level = ?', player.id, slot);
    }
    const now = Date.now();
    if (level === null) {
      this.sql.exec(
        `INSERT INTO endless VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET score = excluded.score, at = excluded.at
         WHERE excluded.score > score`, player.id, week(now), game.score, now);
    } else if (game.status === 'won') {
      this.sql.exec(
        `INSERT INTO levels VALUES (?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET stars = excluded.stars, pieces = excluded.pieces,
         at = CASE WHEN excluded.stars > stars THEN excluded.at ELSE at END
         WHERE excluded.pieces < pieces`, player.id, level, starsFor(game), game.placed, now);
    }
    return { score: game.score };
  }

  /** The puzzle of a day. Kept, because working it out takes most of a request's processing time. */
  puzzle(day) {
    const known = this.one('SELECT * FROM dailies WHERE day = ?', day);
    if (known) return known;
    const { from, to, par } = dailyGame(day);
    this.sql.exec('DELETE FROM dailies WHERE day < ?', addDays(day, -2));
    return this.one('INSERT INTO dailies VALUES (?, ?, ?, ?) RETURNING *', day, from, to, par);
  }

  /**
   * Records a solved daily Word Ladder. The words are checked here, but the number of hints is what the browser
   * says. The first result of a day stays. Stored and answered as 3, 2 or 1; the rankings multiply it by DAILY_WORTH.
   */
  daily(body, player) {
    this.limit(`daily:${player.id}`, 60, HOUR);
    const { day, path, hints } = body;
    const valid =
      Array.isArray(path) && path.length > 1 && path.length <= 300 && path.every((w) => typeof w === 'string') &&
      Number.isInteger(hints) && hints >= 0;
    if (!valid) throw new Refusal(400, 'Not readable.');
    // Yesterday's too, for a ladder finished around midnight.
    if (day !== today() && day !== addDays(today(), -1)) throw new Refusal(422, 'Only the ladder of the day counts.');
    const { first, target, par } = this.puzzle(day);
    const follows = path[0] === first && path.at(-1) === target && path.every((w, i) => i === 0 || !checkGuess({ path: path.slice(0, i) }, w));
    if (!follows) throw new Refusal(422, 'This ladder does not follow the rules.');
    this.sql.exec("INSERT INTO ladder_stars VALUES (?, 'word', ?, ?, ?) ON CONFLICT DO NOTHING",
      player.id, day, starsForLadder(path.length - 1, par, hints), Date.now());
    return { stars: this.one("SELECT stars FROM ladder_stars WHERE player = ? AND game = 'word' AND day = ?", player.id, day).stars };
  }

  /**
   * Records a finished daily round of a word game (Meaning Match, Word Trail or Missing Word). The stars come from
   * replaying the moves here. The first result of a day stays, also when it earned none.
   */
  words(body, player) {
    this.limit(`words:${player.id}`, 120, HOUR);
    const { game, day, moves } = body;
    if (!WORD_GAMES.includes(game) || !Array.isArray(moves) || moves.length > MAX_MOVES) throw new Refusal(400, 'Not readable.');
    // Yesterday's too, for a round finished around midnight.
    if (day !== today() && day !== addDays(today(), -1)) throw new Refusal(422, 'Only the round of the day counts.');
    const result = playWords(dailyRound(game, day), moves);
    if (!result?.done) throw new Refusal(422, 'This round does not follow the rules.');
    this.sql.exec('INSERT INTO ladder_stars VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING', player.id, game, day, result.stars, Date.now());
    return { stars: this.one('SELECT stars FROM ladder_stars WHERE player = ? AND game = ? AND day = ?', player.id, game, day).stars };
  }

  /** The query behind each ranking. Ties go to fewer pieces, then to whoever got there first. */
  board(name) {
    const worth = `stars * CASE WHEN game IN ('word', 'match', 'trail', 'missing') THEN ${DAILY_WORTH} ELSE 1 END`;
    const ladder = `SELECT player, SUM(${worth}) AS score, 0 AS pieces, MAX(at) AS at FROM ladder_stars WHERE game = ? AND stars > 0 GROUP BY player`;
    const boards = {
      week: ['SELECT player, score, 0 AS pieces, at FROM endless WHERE week = ?', week()],
      all: ['SELECT player, MAX(score) AS score, 0 AS pieces, at FROM endless GROUP BY player'],
      levels: ['SELECT player, SUM(stars) AS score, SUM(pieces) AS pieces, MAX(at) AS at FROM levels GROUP BY player'],
      word: [ladder, 'word'],
      class: [ladder, 'class'],
      match: [ladder, 'match'],
      trail: [ladder, 'trail'],
      missing: [ladder, 'missing'],
      // Every star from every game. A new game with stars joins here.
      global: [`SELECT player, SUM(stars) AS score, 0 AS pieces, MAX(at) AS at, SUM(stars * (game = 'basin')) AS basin,
          SUM(stars * (game = 'word')) AS word, SUM(stars * (game = 'class')) AS class,
          SUM(stars * (game = 'match')) AS match, SUM(stars * (game = 'trail')) AS trail, SUM(stars * (game = 'missing')) AS missing
        FROM (SELECT player, 'basin' AS game, stars, at FROM levels UNION ALL SELECT player, game, ${worth}, at FROM ladder_stars WHERE stars > 0)
        GROUP BY player`],
    };
    if (!Object.hasOwn(boards, name ?? '')) throw new Refusal(404, 'Not found.');
    return boards[name];
  }

  /**
   * One class's ranking, for the LMS only (see ClassRanking in index.js). It is asked with the LMS's
   * random IDs of the class, and answers with nicknames, without saying which ID is whose.
   */
  classRanking(board, ids) {
    const [query, ...values] = this.board(board);
    const list = JSON.stringify(ids);
    const mine = 'JOIN players p ON p.id = t.player WHERE p.suspended IS NULL AND p.adal IN (SELECT value FROM json_each(?))';
    const rows = this.sql.exec(
      `WITH t AS (${query}) SELECT ROW_NUMBER() OVER (ORDER BY t.score DESC, t.pieces, t.at) AS place, p.name, t.score, t.pieces
       FROM t ${mine} ORDER BY place`, ...values, list).toArray();
    const { joined } = this.one('SELECT COUNT(*) AS joined FROM players WHERE adal IN (SELECT value FROM json_each(?))', list);
    return { joined, rows };
  }

  /** For the LMS's administrator only (see ClassRanking in index.js). An error is an answer, as a thrown one loses its status on the way. */
  reports() {
    return this.moderation.list();
  }

  decideReport(decision, id) {
    try {
      return this.moderation.decide(decision, Number(id));
    } catch (error) {
      if (error instanceof Refusal) return { error: error.message, status: error.status };
      throw error;
    }
  }

  /** A player's place on a board, or null before their first score there. */
  rank(board, player) {
    const { total, rows } = this.ranking(board, player);
    const own = rows.find((r) => r.me);
    return own ? { place: own.place, total } : null;
  }

  /** The top players, plus the signed-in player's own row when lower down. */
  ranking(board, player) {
    const [query, ...values] = this.board(board);
    const rows = this.sql.exec(
      `WITH t AS (${query}), r AS (SELECT *, ROW_NUMBER() OVER (ORDER BY score DESC, pieces, at) AS place, COUNT(*) OVER () AS total FROM t
         WHERE player NOT IN (SELECT id FROM players WHERE suspended IS NOT NULL))
       SELECT r.*, p.name, r.player = ? AS me FROM r JOIN players p ON p.id = r.player
       WHERE r.place <= ${TOP} OR r.player = ? ORDER BY r.place`, ...values, player?.id ?? 0, player?.id ?? 0).toArray();
    return {
      total: rows[0]?.total ?? 0,
      rows: rows.map((r) => ({ place: r.place, id: r.player, name: r.name, score: r.score, pieces: r.pieces, me: !!r.me,
        ...(board === 'global' && { games: { basin: r.basin, word: r.word, class: r.class, match: r.match, trail: r.trail, missing: r.missing } }) })),
    };
  }
}
