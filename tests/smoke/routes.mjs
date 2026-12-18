// Starts nothing itself: run against a server that is already up, e.g.
//   npx next start -p 3100 & node tests/smoke/routes.mjs http://localhost:3100
// Fails if any route returns a 5xx. Signed-out visitors must get a page or a
// redirect to /login, never a server error. Runs in CI after `npm run build`.

const base = process.argv[2] ?? 'http://localhost:3100';
const routes = [
  '/', '/login', '/login?mode=signup', '/login?error=link',
  '/dashboard', '/academy', '/cases', '/cases/does-not-exist', '/world',
  '/leaderboard', '/progress', '/profile', '/api/export', '/auth/confirm',
];

for (let i = 0; i < 30; i++) {
  try { await fetch(base); break; } catch { await new Promise((r) => setTimeout(r, 1000)); }
}

let failed = 0;
for (const route of routes) {
  const res = await fetch(base + route, { redirect: 'manual' });
  const where = res.headers.get('location') ?? '';
  const ok = res.status < 500;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${res.status} ${route}${where ? ' -> ' + where : ''}`);
}
console.log(`${routes.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
