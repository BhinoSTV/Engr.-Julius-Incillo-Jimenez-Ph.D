import { CLASS_PAR } from '../src/games/word-ladder/classPool.ts';
import { MAX_CLASS, MIN_CLASS, drawClass } from '../src/games/word-ladder/classDraw.ts';
import { checkGuess, shortestPath, starsForLadder } from '../src/games/word-ladder/engine.ts';
import { Refusal } from './refusal.js';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
export const GUEST_DAYS = 30;
const MAX_CLASSES = 30;
// No I, L, O, 0 or 1, which are easy to misread on a projector.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE = /^[A-HJKMNP-Z2-9]{6}$/;
const NAME = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.,'’-]{0,38}[\p{L}\p{M}\p{N}.]$/u;

const clean = (text) => String(text ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ');
const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const pick = (list) => list[Math.floor(random() * list.length)];

/**
 * Class word ladders. A teacher (any account) makes a class and draws; each student gets a word and a number.
 * Students are account holders, who stay, or guests, whose record is erased after GUEST_DAYS.
 * `server` is the GameServer that holds the tables.
 */
export class ClassLadder {
  constructor(server) {
    this.server = server;
    this.sql = server.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS ladder_classes (
        code TEXT PRIMARY KEY, owner INTEGER NOT NULL, title TEXT NOT NULL, size INTEGER NOT NULL, created INTEGER NOT NULL,
        drawn INTEGER, board TEXT, targets TEXT);
      CREATE TABLE IF NOT EXISTS ladder_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, player INTEGER, guest TEXT, name TEXT NOT NULL, key TEXT NOT NULL,
        joined INTEGER NOT NULL, expires INTEGER, slot INTEGER, path TEXT, hints INTEGER NOT NULL DEFAULT 0, started INTEGER, solved INTEGER,
        UNIQUE (code, key), UNIQUE (code, player), UNIQUE (code, guest), UNIQUE (code, slot));
      CREATE TABLE IF NOT EXISTS ladder_blocked (code TEXT NOT NULL, player INTEGER, guest TEXT);
    `);
  }

  /** Erases guests whose time is up, and asks to be woken for the next one. */
  async purge() {
    this.sql.exec('DELETE FROM ladder_members WHERE expires <= ?', Date.now());
    const { next } = this.server.one('SELECT MIN(expires) AS next FROM ladder_members');
    if (next) await this.server.ctx.storage.setAlarm(next);
  }

  /** Removes everything an account holds here, when the account is deleted. */
  forgetPlayer(id) {
    this.sql.exec('DELETE FROM ladder_members WHERE player = ? OR code IN (SELECT code FROM ladder_classes WHERE owner = ?)', id, id);
    this.sql.exec('DELETE FROM ladder_blocked WHERE player = ? OR code IN (SELECT code FROM ladder_classes WHERE owner = ?)', id, id);
    this.sql.exec('DELETE FROM ladder_classes WHERE owner = ?', id);
  }

  /**
   * Gives account holders the stars of the ladders they have solved: one member, one player, or everyone.
   * Only the best ladder of a day counts, so drawing again and again earns nothing extra. Stars stay when the
   * class is drawn again or deleted.
   */
  award({ member = null, player = null } = {}) {
    const solved = this.sql.exec(
      `SELECT * FROM ladder_members WHERE player IS NOT NULL AND solved IS NOT NULL
       AND (?1 IS NULL OR id = ?1) AND (?2 IS NULL OR player = ?2)`, member, player).toArray();
    for (const m of solved) {
      const day = new Date(m.solved + 8 * HOUR).toISOString().slice(0, 10); // Philippine time
      this.sql.exec(
        `INSERT INTO ladder_stars VALUES (?, 'class', ?, ?, ?) ON CONFLICT DO UPDATE SET stars = excluded.stars, at = excluded.at
         WHERE excluded.stars > stars`, m.player, day, starsForLadder(JSON.parse(m.path).length - 1, CLASS_PAR, m.hints), m.solved);
    }
  }

  /** `who` is { player, guest, ip }: the signed-in player, the hash of the guest cookie, either or both null. */
  find(code, who) {
    const wanted = String(code ?? '').toUpperCase().trim();
    const found = CODE.test(wanted) ? this.server.one('SELECT * FROM ladder_classes WHERE code = ?', wanted) : null;
    if (!found) {
      this.server.limit(`ladder-code:${who.ip}`, 300, HOUR);
      throw new Refusal(404, 'No class has that code. Check it with your teacher.');
    }
    return found;
  }

  member(code, who) {
    const now = Date.now();
    return (
      (who.player && this.server.one('SELECT * FROM ladder_members WHERE code = ? AND player = ?', code, who.player.id)) ||
      (who.guest && this.server.one('SELECT * FROM ladder_members WHERE code = ? AND guest = ? AND expires > ?', code, who.guest, now)) ||
      null
    );
  }

  /** Whether this is the class's teacher or one of its students. */
  belongs(code, who) {
    return this.find(code, who).owner === who.player?.id || !!this.member(code, who);
  }

  owned(code, who) {
    const c = this.find(code, who);
    if (c.owner !== who.player?.id) throw new Refusal(403, 'Only the teacher who made this class can do that.');
    return c;
  }

  mine(who) {
    const row = 'c.code, c.title, c.size, c.drawn, (SELECT COUNT(*) FROM ladder_members n WHERE n.code = c.code) AS joined';
    return {
      teaching: this.sql.exec(`SELECT ${row} FROM ladder_classes c WHERE c.owner = ? ORDER BY c.created DESC`, who.player?.id ?? 0).toArray(),
      joined: this.sql.exec(
        `SELECT ${row}, m.name, m.expires, m.solved FROM ladder_classes c JOIN ladder_members m ON m.code = c.code
         WHERE m.player = ? OR (m.guest = ? AND m.expires > ?) ORDER BY m.joined DESC`, who.player?.id ?? 0, who.guest ?? '', Date.now()).toArray(),
    };
  }

  /** Everyone in the class. Solvers come first: fewest steps, then fewest hints, then least time. */
  results(c) {
    const board = JSON.parse(c.board ?? 'null');
    const targets = JSON.parse(c.targets ?? 'null');
    const rows = this.sql.exec('SELECT * FROM ladder_members WHERE code = ? ORDER BY key', c.code).toArray().map((m) => ({
      id: m.id,
      name: m.name,
      guest: m.player === null,
      from: board && board[m.slot],
      number: board && targets[m.slot] + 1,
      steps: m.path ? JSON.parse(m.path).length - 1 : 0,
      hints: m.hints,
      opened: m.started !== null,
      seconds: m.solved === null ? null : Math.round((m.solved - m.started) / 1000),
      place: null,
    }));
    const solved = rows.filter((r) => r.seconds !== null)
      .sort((a, b) => a.steps - b.steps || a.hints - b.hints || a.seconds - b.seconds);
    const same = (a, b) => a && a.steps === b.steps && a.hints === b.hints && a.seconds === b.seconds;
    solved.forEach((r, i) => (r.place = same(solved[i - 1], r) ? solved[i - 1].place : i + 1));
    return [...solved, ...rows.filter((r) => r.seconds === null)];
  }

  view(code, who) {
    const c = this.find(code, who);
    const { joined } = this.server.one('SELECT COUNT(*) AS joined FROM ladder_members WHERE code = ?', c.code);
    const about = { code: c.code, title: c.title, size: c.size, joined, drawn: c.drawn };
    const board = JSON.parse(c.board ?? 'null');
    if (c.owner === who.player?.id) return { ...about, role: 'teacher', board, members: this.results(c), blocked: this.blocked(c.code) };

    const m = this.member(c.code, who);
    if (!m) return { ...about, role: 'visitor' };
    const me = { name: m.name, expires: m.expires };
    if (!c.drawn) return { ...about, role: 'student', me };
    // The clock starts when the student first sees the puzzle.
    if (m.started === null) this.sql.exec('UPDATE ladder_members SET started = ? WHERE id = ?', Date.now(), m.id);
    const to = JSON.parse(c.targets)[m.slot];
    const ranking = this.results(c).filter((r) => r.place)
      .map(({ id, name, place, steps, hints, seconds }) => ({ id, name, place, steps, hints, seconds, me: id === m.id }));
    return {
      ...about, role: 'student', me, board, ranking,
      puzzle: { from: board[m.slot], to: board[to], number: to + 1, par: CLASS_PAR, path: JSON.parse(m.path), hints: m.hints, solved: m.solved !== null },
    };
  }

  blocked(code) {
    return this.server.one('SELECT COUNT(*) AS n FROM ladder_blocked WHERE code = ?', code).n;
  }

  freeSlot(c) {
    const taken = new Set(this.sql.exec('SELECT slot FROM ladder_members WHERE code = ?', c.code).toArray().map((r) => r.slot));
    return pick(Array.from({ length: c.size }, (_, i) => i).filter((i) => !taken.has(i)));
  }

  create(body, who) {
    if (!who.player) throw new Refusal(401, 'Please sign in to make a class.');
    this.server.moderation.agree(body, who.player);
    const title = clean(body.title);
    if (title.length < 2 || title.length > 60) throw new Refusal(400, 'Give the class a name of 2 to 60 characters.');
    const { size } = body;
    if (!Number.isInteger(size) || size < MIN_CLASS || size > MAX_CLASS) {
      throw new Refusal(400, `Class size must be a whole number from ${MIN_CLASS} to ${MAX_CLASS}.`);
    }
    if (this.server.one('SELECT COUNT(*) AS n FROM ladder_classes WHERE owner = ?', who.player.id).n >= MAX_CLASSES) {
      throw new Refusal(409, `You already have ${MAX_CLASSES} classes. Delete one you no longer need.`);
    }
    for (;;) {
      const code = Array.from({ length: 6 }, () => pick(LETTERS)).join('');
      const made = this.server.one(
        'INSERT INTO ladder_classes (code, owner, title, size, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING code',
        code, who.player.id, title, size, Date.now());
      if (made) return this.view(code, who);
    }
  }

  /** `newGuest` is the hash to file a guest under when they have no guest cookie yet. */
  async join(body, who, newGuest) {
    const c = this.find(body.code, who);
    if (c.owner === who.player?.id) throw new Refusal(409, 'You are the teacher of this class.');
    if (this.member(c.code, who)) return this.view(c.code, who);
    if (this.server.one('SELECT 1 FROM ladder_blocked WHERE code = ? AND (player = ? OR guest = ?)', c.code, who.player?.id ?? 0, who.guest ?? '')) {
      throw new Refusal(403, 'Your teacher has removed you from this class. Please talk to your teacher.');
    }
    this.server.moderation.agree(body, who.player);
    // Generous, because a whole class can share one internet address.
    this.server.limit(`ladder-join:${who.ip}`, 500, HOUR);
    const name = clean(body.name);
    if (!NAME.test(name)) throw new Refusal(400, 'Use a name of 2 to 40 letters. Spaces, dots, commas and dashes are fine.');
    if (this.server.one('SELECT COUNT(*) AS n FROM ladder_members WHERE code = ?', c.code).n >= c.size) {
      throw new Refusal(409, `This class is full (${c.size}). Please tell your teacher.`);
    }
    const now = Date.now();
    const guest = who.player ? null : (who.guest ?? newGuest);
    const slot = c.drawn ? this.freeSlot(c) : null;
    const path = c.drawn ? JSON.stringify([JSON.parse(c.board)[slot]]) : null;
    const added = this.server.one(
      `INSERT INTO ladder_members (code, player, guest, name, key, joined, expires, slot, path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (code, key) DO NOTHING RETURNING id`,
      c.code, who.player?.id ?? null, guest, name, name.toLowerCase(), now, guest && now + GUEST_DAYS * DAY, slot, path);
    if (!added) throw new Refusal(409, 'Someone in this class already uses that name. Add your surname or initial.');
    if (guest) await this.purge();
    return this.view(c.code, { ...who, guest: guest ?? who.guest });
  }

  /** Draws the words and numbers. Drawing again starts a new round and clears the last one. */
  draw(body, who) {
    const c = this.owned(body.code, who);
    this.server.limit(`ladder-draw:${who.player.id}`, 60, HOUR);
    if (c.drawn !== (body.drawn ?? null)) throw new Refusal(409, 'This class was already drawn on another screen. Reload the page.');
    const { board, targets } = drawClass(c.size, random);
    // The board is already in random order, but the list of students is not, so slots are drawn too.
    this.sql.exec('UPDATE ladder_members SET slot = NULL, path = NULL, hints = 0, started = NULL, solved = NULL WHERE code = ?', c.code);
    // Always later than the last draw, so a page still showing that one is noticed.
    this.sql.exec('UPDATE ladder_classes SET drawn = ?, board = ?, targets = ? WHERE code = ?',
      Math.max(Date.now(), (c.drawn ?? 0) + 1), JSON.stringify(board), JSON.stringify(targets), c.code);
    const free = board.map((_, i) => i);
    for (const { id } of this.sql.exec('SELECT id FROM ladder_members WHERE code = ?', c.code).toArray()) {
      const [slot] = free.splice(Math.floor(random() * free.length), 1);
      this.sql.exec('UPDATE ladder_members SET slot = ?, path = ? WHERE id = ?', slot, JSON.stringify([board[slot]]), id);
    }
    return this.view(c.code, who);
  }

  /** The student's own game, once the page shows the same round and step as the server. */
  turn(body, who) {
    const c = this.find(body.code, who);
    const m = this.member(c.code, who);
    if (!m) throw new Refusal(403, 'You are no longer in this class. Join again.');
    this.server.limit(`ladder-turn:${m.id}`, 1000, HOUR);
    const path = JSON.parse(m.path ?? 'null');
    if (!c.drawn || c.drawn !== body.drawn || path.length !== body.at) throw new Refusal(409, 'The game changed on another screen. It is up to date now.');
    if (m.solved !== null) throw new Refusal(409, 'You already solved this ladder.');
    const board = JSON.parse(c.board);
    return { c, m, path, to: board[JSON.parse(c.targets)[m.slot]] };
  }

  play(body, who) {
    const { c, m, path, to } = this.turn(body, who);
    const word = String(body.word ?? '').toLowerCase();
    const problem = checkGuess({ path }, word);
    if (problem) throw new Refusal(422, problem);
    if (path.length >= 60) throw new Refusal(422, 'This ladder is very long. Undo some steps first.');
    path.push(word);
    const now = Date.now();
    this.sql.exec('UPDATE ladder_members SET path = ?, started = COALESCE(started, ?), solved = ? WHERE id = ?',
      JSON.stringify(path), now, word === to ? now : null, m.id);
    if (word === to) this.award({ member: m.id });
    return this.view(c.code, who);
  }

  undo(body, who) {
    const { c, m, path } = this.turn(body, who);
    if (path.length > 1) this.sql.exec('UPDATE ladder_members SET path = ? WHERE id = ?', JSON.stringify(path.slice(0, -1)), m.id);
    return this.view(c.code, who);
  }

  hint(body, who) {
    const { c, m, path, to } = this.turn(body, who);
    const route = shortestPath(path[path.length - 1], to);
    if (!route) throw new Refusal(422, 'No route from here. Undo a step.');
    this.sql.exec('UPDATE ladder_members SET hints = hints + 1 WHERE id = ?', m.id);
    return { ...this.view(c.code, who), hint: { word: route[1], left: route.length - 1 } };
  }

  remove(body, who) {
    const c = this.owned(body.code, who);
    const id = Number(body.member) || 0;
    // A guest is known only by a cookie, so one who clears it, or uses another browser, can join again.
    if (body.block === true) this.sql.exec('INSERT INTO ladder_blocked SELECT code, player, guest FROM ladder_members WHERE code = ? AND id = ?', c.code, id);
    this.sql.exec('DELETE FROM ladder_members WHERE code = ? AND id = ?', c.code, id);
    return this.view(c.code, who);
  }

  /** Lets everyone who was blocked from this class join again. */
  unblock(body, who) {
    const c = this.owned(body.code, who);
    this.sql.exec('DELETE FROM ladder_blocked WHERE code = ?', c.code);
    return this.view(c.code, who);
  }

  delete(body, who) {
    const c = this.owned(body.code, who);
    this.sql.exec('DELETE FROM ladder_members WHERE code = ?', c.code);
    this.sql.exec('DELETE FROM ladder_blocked WHERE code = ?', c.code);
    this.sql.exec('DELETE FROM ladder_classes WHERE code = ?', c.code);
    return {};
  }

  /** Moves a guest's records to the account they are now signed in to, so they are not erased. */
  keep(who) {
    if (!who.player) throw new Refusal(401, 'Please sign in first.');
    if (who.guest) {
      this.sql.exec(
        `UPDATE ladder_members SET player = ?1, guest = NULL, expires = NULL WHERE guest = ?2 AND expires > ?3
         AND code NOT IN (SELECT code FROM ladder_members WHERE player = ?1)
         AND code NOT IN (SELECT code FROM ladder_classes WHERE owner = ?1)`, who.player.id, who.guest, Date.now());
      this.award({ player: who.player.id });
    }
    return {};
  }
}
