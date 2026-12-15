// Applies the real migration to a throwaway Postgres with a Supabase-like auth stub, then checks RLS.
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';
import fs from 'node:fs';

const MIG = process.argv[2];
// persistent:true + our own retrying cleanup: on Windows, postgres children still hold locks when stop() returns (EBUSY).
const DIR = './data-' + Date.now();
const db = new EmbeddedPostgres({ databaseDir: DIR, user: 'postgres', password: 'pw', port: 54329, persistent: true });
await db.initialise(); await db.start();
const c = new pg.Client({ host: 'localhost', port: 54329, user: 'postgres', password: 'pw', database: 'postgres' });
await c.connect();
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); };
try {
  await c.query(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::json->>'sub','')::uuid $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
    grant execute on function auth.uid() to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  `);
  await c.query(fs.readFileSync(MIG, 'utf8'));
  ok('migration applies cleanly', true);
  const A = '11111111-1111-1111-1111-111111111111', B = '22222222-2222-2222-2222-222222222222', H = '33333333-3333-3333-3333-333333333333';
  await c.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1,'a@x.in','{"display_name":"Ananya"}'),($2,'b@x.in','{"display_name":"Rohan"}'),($3,'h@x.in','{"display_name":"Hidden"}')`, [A, B, H]);
  ok('AUTH-01 sign-up trigger creates profiles', (await c.query('select count(*)::int n from profiles')).rows[0].n === 3);
  await c.query(`update profiles set show_on_leaderboard=false where id=$1`, [H]);

  const as = async (uid, sql, params = []) => {
    await c.query('begin');
    try {
      await c.query(`set local role ${uid ? 'authenticated' : 'anon'}`);
      await c.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: uid || '' })]);
      const r = await c.query(sql, params); await c.query('commit'); return { rows: r.rows, rowCount: r.rowCount };
    } catch (e) { await c.query('rollback'); return { error: e.message }; }
  };
  const svc = async (sql, params = []) => { await c.query('begin'); await c.query('set local role service_role'); const r = await c.query(sql, params); await c.query('commit'); return r; };

  ok('SEC-01 student reads own profile', (await as(A, 'select * from profiles')).rows.length === 1);
  ok('SEC-01 student cannot read another profile', (await as(A, 'select * from profiles where id=$1', [B])).rows.length === 0);
  ok('student can edit own display name', (await as(A, `update profiles set display_name='Ananya R' where id=$1`, [A])).rowCount === 1);
  ok('student cannot make self admin', !!(await as(A, `update profiles set is_admin=true where id=$1`, [A])).error);
  ok('student cannot edit someone else', (await as(A, `update profiles set display_name='hacked' where id=$1`, [B])).rowCount === 0);
  ok('student can mark a resource done', !(await as(A, `insert into resource_progress (user_id, resource_id, done) values ($1,'r-mkt',true)`, [A])).error);
  ok('student cannot write progress for another', !!(await as(A, `insert into resource_progress (user_id, resource_id, done) values ($1,'r-mkt',true)`, [B])).error);
  ok('ACAD-04 student cannot forge a quiz score', !!(await as(A, `insert into quiz_attempts (user_id, resource_id, answers, correct, total) values ($1,'r-mkt','{1,1,1}',3,3)`, [A])).error);
  ok('student cannot forge an evaluation submission', !!(await as(A, `insert into case_submissions (user_id, case_id, attempt, answer) values ($1,'x',1,'{}')`, [A])).error);
  ok('SIM-08 student cannot write game state', !!(await as(A, `insert into sim_companies (user_id,name,mode,seed,state) values ($1,'X','free',1,'{}')`, [A])).error);
  ok('student cannot award self XP', !!(await as(A, `insert into xp_events (user_id,source,source_id,amount) values ($1,'x','y',500)`, [A])).error);
  ok('student cannot read AI cost log', (await as(A, 'select * from ai_calls')).rows?.length === 0);

  // server writes
  for (const [u, s] of [[A, 82], [B, 64], [H, 91]]) await svc(`insert into sim_companies (user_id,name,mode,season,seed,state,status,score) values ($1,'Co','season','2026-W50',5,'{}','finished',$2)`, [u, s]);
  ok('one run per season enforced', !!(await (async () => { try { await svc(`insert into sim_companies (user_id,name,mode,season,seed,state,status,score) values ($1,'Co2','season','2026-W50',5,'{}','active',null)`, [A]); return null; } catch (e) { await c.query('rollback').catch(() => {}); return e; } })()));
  await svc(`insert into sim_companies (user_id,name,mode,seed,state) values ($1,'Free','free',9,'{}')`, [A]);
  ok('one active company per student enforced', !!(await (async () => { try { await svc(`insert into sim_companies (user_id,name,mode,seed,state) values ($1,'Free2','free',10,'{}')`, [A]); return null; } catch (e) { await c.query('rollback').catch(() => {}); return e; } })()));
  ok('SEC-02 student sees only own companies', (await as(A, 'select * from sim_companies')).rows.length === 2);

  const lb = await as(A, `select * from season_leaderboard('2026-W50')`);
  ok('leaderboard ranks visible players', lb.rows?.length === 2 && lb.rows[0].display_name === 'Ananya R' && lb.rows[0].is_me === true);
  ok('leaderboard hides opted-out players from others', !lb.rows?.some(r => r.display_name === 'Hidden'));
  ok('leaderboard exposes no ids or emails', lb.rows && !Object.keys(lb.rows[0]).some(k => /id|email/.test(k)));
  const lbH = await as(H, `select * from season_leaderboard('2026-W50')`);
  ok('opted-out player still sees own rank', lbH.rows?.some(r => r.is_me && r.display_name === 'Hidden'));
  ok('anonymous visitors cannot read leaderboard', !!(await as(null, `select * from season_leaderboard('2026-W50')`)).error);

  ok('AUTH-06 delete_my_account works', !(await as(B, 'select delete_my_account()')).error);
  ok('AUTH-06 deletion cascades', (await c.query('select (select count(*) from auth.users where id=$1)::int u, (select count(*) from sim_companies where user_id=$1)::int c, (select count(*) from profiles where id=$1)::int p', [B])).rows.every(r => r.u === 0 && r.c === 0 && r.p === 0));
  ok('anonymous cannot delete accounts', !!(await as(null, 'select delete_my_account()')).error);
} catch (e) { fail++; console.log('FAIL unexpected:', e.message); }
await c.end(); await db.stop();
fs.rmSync(DIR, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
