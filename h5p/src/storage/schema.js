// The service owns its tables, in their own Postgres schema, so they stay out
// of Rails' migrations and structure.sql. Append to this list; never edit it.
const MIGRATIONS = [
  `CREATE TABLE h5p.contents (
     id uuid PRIMARY KEY,
     metadata jsonb NOT NULL,
     -- json, not jsonb: keeps parameters exactly as the editor sent them.
     parameters json NOT NULL,
     creator_id text,
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now()
   );
   CREATE INDEX contents_metadata_idx ON h5p.contents USING gin (metadata jsonb_path_ops);

   CREATE TABLE h5p.libraries (
     ubername text PRIMARY KEY,
     machine_name text NOT NULL,
     metadata jsonb NOT NULL,
     additional_metadata jsonb NOT NULL DEFAULT '{}',
     created_at timestamptz NOT NULL DEFAULT now(),
     updated_at timestamptz NOT NULL DEFAULT now()
   );
   CREATE INDEX libraries_machine_name_idx ON h5p.libraries (machine_name);

   CREATE TABLE h5p.key_values (
     key text PRIMARY KEY,
     value jsonb
   );`
];

export async function migrate(pool) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Several instances may boot at once.
    await client.query("SELECT pg_advisory_xact_lock(hashtext('h5p:migrate'))");
    await client.query("CREATE SCHEMA IF NOT EXISTS h5p");
    await client.query(
      "CREATE TABLE IF NOT EXISTS h5p.schema_migrations (version int PRIMARY KEY)"
    );
    const { rows } = await client.query(
      "SELECT coalesce(max(version), 0) AS version FROM h5p.schema_migrations"
    );
    for (let i = rows[0].version; i < MIGRATIONS.length; i += 1) {
      await client.query(MIGRATIONS[i]);
      await client.query("INSERT INTO h5p.schema_migrations VALUES ($1)", [
        i + 1
      ]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
