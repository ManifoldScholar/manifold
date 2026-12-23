import { setTimeout as sleep } from "node:timers/promises";
import pg from "pg";

/** Cache for H5P Hub data and similar. */
export class PostgresKeyValueStorage {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async load(key) {
    const { rows } = await this.#pool.query(
      "SELECT value FROM h5p.key_values WHERE key = $1",
      [key]
    );
    return rows[0]?.value;
  }

  async save(key, value) {
    await this.#pool.query(
      `INSERT INTO h5p.key_values VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
      [key, JSON.stringify(value ?? null)]
    );
  }
}

/**
 * Stops two processes from installing the same library at once, using advisory
 * locks.
 *
 * Installing one library takes a second lock inside the first, and a package
 * installs dozens of libraries in parallel. With a connection per lock, the
 * outer locks can use up any pool and leave the inner ones waiting forever. So
 * all locks share one connection, which must never block: waiting is done by
 * polling. Postgres lets a session take the same lock twice, so `#held` keeps
 * callers within this process apart.
 */
export class PostgresLockProvider {
  #connection;

  #held = new Set();

  constructor(connectionString) {
    this.#connection = new pg.Pool({
      connectionString,
      max: 1,
      idleTimeoutMillis: 0
    });
    this.#connection.on("error", error => console.error(error));
  }

  end() {
    return this.#connection.end();
  }

  async #tryLock(key) {
    if (this.#held.has(key)) return false;
    this.#held.add(key);
    let locked = false;
    try {
      const { rows } = await this.#connection.query(
        "SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS locked",
        [`h5p:${key}`]
      );
      locked = rows[0].locked;
      return locked;
    } finally {
      if (!locked) this.#held.delete(key);
    }
  }

  async #unlock(key) {
    try {
      await this.#connection.query(
        "SELECT pg_advisory_unlock(hashtextextended($1, 0))",
        [`h5p:${key}`]
      );
    } catch (error) {
      // A lost connection has already released its locks.
      console.error(error);
    } finally {
      this.#held.delete(key);
    }
  }

  async acquire(key, callback, { timeout, maxOccupationTime }) {
    const deadline = Date.now() + timeout;
    // The library recognises the messages "timeout" and
    // "occupation-time-exceeded".
    while (!(await this.#tryLock(key))) {
      if (Date.now() >= deadline) throw new Error("timeout");
      await sleep(25);
    }

    let timer;
    try {
      return await Promise.race([
        callback(),
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(new Error("occupation-time-exceeded")),
            maxOccupationTime
          );
        })
      ]);
    } finally {
      clearTimeout(timer);
      await this.#unlock(key);
    }
  }
}
