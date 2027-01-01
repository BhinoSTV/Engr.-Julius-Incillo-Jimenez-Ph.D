import { Refusal } from './refusal.js';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
/** Raise it when the rules (src/pages/GameRules.tsx) change in a way people must agree to again. */
export const RULES = 1;
/** Dealt-with reports are erased after this many days. */
const KEEP_DAYS = 90;
/** Open reports held at once, so that a flood cannot fill the storage. */
const MAX_OPEN = 1000;
const REASONS = ['offensive', 'personal', 'pretending', 'other'];
const PLACES = ['lesson', 'whiteboard', 'games', 'other'];

const clean = (text) => String(text ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ');

/**
 * Reports about what people typed, and what the administrator does about them. Who sent a report is not stored.
 * A report is about a nickname in the rankings (player), a name in a class ladder (member), the name of a class
 * (class), or anything else (general). `text` is what was reported; once it has changed, the report is settled.
 * `server` is the GameServer that holds the tables.
 */
export class Moderation {
  constructor(server) {
    this.server = server;
    this.sql = server.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, target TEXT NOT NULL, text TEXT NOT NULL,
        reasons TEXT NOT NULL, count INTEGER NOT NULL, first INTEGER NOT NULL, last INTEGER NOT NULL,
        decision TEXT, decided INTEGER, UNIQUE (kind, target, text));
      CREATE TABLE IF NOT EXISTS refused_names (key TEXT PRIMARY KEY);
    `);
    // rules: the version agreed to. suspended: since when. replaced: the administrator took the name away and the
    // player has not chosen another; until then players.key is still the old name, which a password needs (see stretch
    // in src/games/account.ts), and shown holds the key of the name everyone sees.
    for (const [column, type] of [['rules', 'INTEGER'], ['suspended', 'INTEGER'], ['replaced', 'INTEGER'], ['shown', 'TEXT']]) {
      if (!server.one('SELECT 1 FROM pragma_table_info(\'players\') WHERE name = ?', column)) {
        this.sql.exec(`ALTER TABLE players ADD COLUMN ${column} ${type}`);
      }
    }
  }

  /** Before someone types anything others can see. Agreeing once is enough for a player. */
  agree(body, player) {
    if (player?.rules >= RULES) return;
    if (body.agreed !== true) throw new Refusal(400, 'Please agree to the rules first. If you do not see them, reload the page.');
    if (player) this.sql.exec('UPDATE players SET rules = ? WHERE id = ?', RULES, player.id);
  }

  /** Whether a nickname cannot be chosen: taken, or taken away from someone by the administrator. */
  unavailable(key) {
    return !!this.server.one(
      'SELECT 1 FROM players WHERE key = ?1 OR shown = ?1 UNION ALL SELECT 1 FROM refused_names WHERE key = ?1', key);
  }

  /** What a report is about as it is now, or null when it is gone. */
  subject(kind, target) {
    if (kind === 'player') {
      const p = this.server.one('SELECT id, name, suspended FROM players WHERE id = ?', Number(target));
      return p && !p.suspended ? { text: p.name, player: p.id } : null;
    }
    if (kind === 'member') {
      const m = this.server.one(
        'SELECT m.name, m.player, c.title, c.code FROM ladder_members m JOIN ladder_classes c ON c.code = m.code WHERE m.id = ?', Number(target));
      return m && { text: m.name, player: m.player, title: m.title, code: m.code };
    }
    const c = this.server.one('SELECT title, owner, code FROM ladder_classes WHERE code = ?', target);
    return c && { text: c.title, player: c.owner, code: c.code };
  }

  /** Adds a report. Guests can send one too, since they see the same names. */
  report(body, who) {
    const { kind } = body;
    let target = '';
    let text;
    let reason = body.reason;
    if (kind === 'general') {
      this.server.limit(`report-text:${who.ip}`, 30, HOUR);
      text = clean(body.text);
      reason = body.place;
      if (!PLACES.includes(reason)) throw new Refusal(400, 'Choose where it is.');
      if (text.length < 5 || text.length > 500) throw new Refusal(400, 'Describe the problem in 5 to 500 characters.');
    } else {
      if (!['player', 'member', 'class'].includes(kind) || !REASONS.includes(reason)) throw new Refusal(400, 'Choose a reason.');
      // Generous, because a whole class can share one internet address.
      this.server.limit(`report:${who.ip}`, 200, HOUR);
      target = kind === 'class' ? this.server.ladder.find(body.id, who).code : String(Number(body.id) || 0);
      const subject = this.subject(kind, target);
      // Names in a class are for that class, so only its people can report them.
      if (!subject || (kind === 'member' && !this.server.ladder.belongs(subject.code, who))) {
        throw new Refusal(404, 'That name is no longer there.');
      }
      text = subject.text;
    }
    const old = this.server.one('SELECT * FROM reports WHERE kind = ? AND target = ? AND text = ?', kind, target, text);
    if (!old && this.server.one('SELECT COUNT(*) AS n FROM reports WHERE decided IS NULL').n >= MAX_OPEN) {
      throw new Refusal(503, 'Too many reports are waiting. Please try again tomorrow.');
    }
    const reasons = JSON.parse(old?.reasons ?? '{}');
    reasons[reason] = (reasons[reason] ?? 0) + 1;
    const now = Date.now();
    // A new report opens a settled one again.
    this.sql.exec(
      `INSERT INTO reports (kind, target, text, reasons, count, first, last) VALUES (?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT (kind, target, text) DO UPDATE SET reasons = excluded.reasons, count = count + 1, last = excluded.last, decided = NULL`,
      kind, target, text, JSON.stringify(reasons), now, now);
    return { ok: true };
  }

  /** Erases reports about names that no longer exist or have changed, and old ones already dealt with. */
  sweep() {
    this.sql.exec(`
      DELETE FROM reports WHERE kind = 'player' AND NOT EXISTS (SELECT 1 FROM players p WHERE p.id = CAST(target AS INTEGER) AND p.name = text);
      DELETE FROM reports WHERE kind = 'member' AND NOT EXISTS (SELECT 1 FROM ladder_members m WHERE m.id = CAST(target AS INTEGER) AND m.name = text);
      DELETE FROM reports WHERE kind = 'class' AND NOT EXISTS (SELECT 1 FROM ladder_classes c WHERE c.code = target AND c.title = text);
    `);
    this.sql.exec('DELETE FROM reports WHERE decided < ?', Date.now() - KEEP_DAYS * DAY);
  }

  /** What the administrator sees in the LMS. */
  list() {
    this.sweep();
    const reports = this.sql.exec('SELECT * FROM reports WHERE decided IS NULL ORDER BY count DESC, last DESC LIMIT 200').toArray().map((r) => {
      const about = r.kind === 'general' ? null : this.subject(r.kind, r.target);
      return {
        id: r.id, kind: r.kind, text: r.text, reasons: JSON.parse(r.reasons), count: r.count, first: r.first, last: r.last,
        keptBefore: r.decision === 'keep',
        classTitle: about?.title ?? null,
        canSuspend: !!about?.player,
      };
    });
    const suspended = this.sql.exec('SELECT id, name, suspended AS since FROM players WHERE suspended IS NOT NULL ORDER BY suspended DESC').toArray();
    return { waiting: this.server.one('SELECT COUNT(*) AS n FROM reports WHERE decided IS NULL').n, reports, suspended };
  }

  /** keep, replace or suspend for a report; restore for a suspended player. */
  decide(decision, id) {
    if (decision === 'restore') {
      if (!this.server.one('UPDATE players SET suspended = NULL WHERE id = ? RETURNING id', id)) throw new Refusal(404, 'That player is gone.');
      return this.list();
    }
    const r = this.server.one('SELECT * FROM reports WHERE id = ? AND decided IS NULL', id);
    if (!r) throw new Refusal(404, 'This report was already dealt with. Refresh the list.');
    const about = r.kind === 'general' ? null : this.subject(r.kind, r.target);
    // Someone may have changed the name since the list was opened. What was not read must not be judged.
    if (r.kind !== 'general' && about?.text !== r.text && decision !== 'keep') throw new Refusal(409, 'That name has changed since. Refresh the list.');
    if (decision === 'suspend') {
      if (!about?.player) throw new Refusal(400, 'This person has no player account to suspend.');
      this.suspend(about.player);
    } else if (decision === 'replace') {
      if (!about) throw new Refusal(400, 'There is no name to replace.');
      if (r.kind === 'player') this.replacePlayer(about.player);
      else if (r.kind === 'member') this.replaceMember(Number(r.target));
      else this.sql.exec("UPDATE ladder_classes SET title = 'Class ' || code WHERE code = ?", r.target);
    } else if (decision !== 'keep') throw new Refusal(400, 'Choose what to do.');
    this.sql.exec('UPDATE reports SET decision = ?, decided = ? WHERE id = ?', decision, Date.now(), id);
    return this.list();
  }

  /** Scores stay. The player is asked to choose another name. */
  replacePlayer(id) {
    let name = `Player ${id}`;
    while (this.unavailable(name.toLowerCase())) name = `Player ${id}-${Math.floor(Math.random() * 1000)}`;
    const old = this.server.one('SELECT name FROM players WHERE id = ?', id);
    this.sql.exec('INSERT OR IGNORE INTO refused_names VALUES (?)', old.name.toLowerCase());
    this.sql.exec('UPDATE players SET name = ?, shown = ?, replaced = ? WHERE id = ?', name, name.toLowerCase(), Date.now(), id);
  }

  replaceMember(id) {
    const { code } = this.server.one('SELECT code FROM ladder_members WHERE id = ?', id);
    let name = `Student ${id}`;
    while (this.server.one('SELECT 1 FROM ladder_members WHERE code = ? AND key = ? AND id <> ?', code, name.toLowerCase(), id)) {
      name = `Student ${id}-${Math.floor(Math.random() * 1000)}`;
    }
    this.sql.exec('UPDATE ladder_members SET name = ?, key = ? WHERE id = ?', name, name.toLowerCase(), id);
  }

  /** Out of the rankings, with every other name they typed replaced. They can still delete the account. */
  suspend(id) {
    this.sql.exec('UPDATE players SET suspended = ? WHERE id = ?', Date.now(), id);
    for (const m of this.sql.exec('SELECT id FROM ladder_members WHERE player = ?', id).toArray()) this.replaceMember(m.id);
    this.sql.exec("UPDATE ladder_classes SET title = 'Class ' || code WHERE owner = ?", id);
  }
}
