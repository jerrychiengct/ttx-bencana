// Starts the real server code locally with its own throwaway storage.
import { spawn, execFileSync } from 'child_process'; import net from 'net'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), win = process.platform === 'win32';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const until = async (f, what, ms = 15000) => { const end = Date.now() + ms; for (;;) { const v = await f(); if (v) return v; if (Date.now() > end) throw new Error('timed out: ' + what); await sleep(25); } };
const freePort = () => new Promise(r => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
export const tempStore = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ttx-test-'));
export async function serve(store) {
  const port = await freePort(), inspect = await freePort(); let out = '';
  const p = spawn(process.execPath, [path.join(root, 'node_modules/wrangler/bin/wrangler.js'), 'dev', '--ip', '127.0.0.1', '--port', port, '--inspector-port', inspect, '--persist-to', store, '--show-interactive-dev-session=false'], { cwd: root, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' }, detached: !win });
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  await until(async () => { if (p.exitCode != null) throw new Error('server stopped:\n' + out); try { return (await fetch(`http://127.0.0.1:${port}/api/ping`)).ok; } catch { return false; } }, 'server start', 60000);
  return { port, url: `http://127.0.0.1:${port}`, log: () => out, async stop() { try { win ? execFileSync('taskkill', ['/PID', p.pid, '/T', '/F'], { stdio: 'ignore' }) : process.kill(-p.pid, 'SIGKILL'); } catch {} await sleep(500); } };
}
// A plain TCP relay in front of the server, so a test can cut one phone's connection like bad Wi-Fi does.
export async function relay(port) { const open = new Set(); let blocked = false;
  const s = net.createServer(c => { if (blocked) return c.destroy(); const u = net.connect(port, '127.0.0.1'); open.add(c); c.pipe(u); u.pipe(c); const end = () => { open.delete(c); c.destroy(); u.destroy(); }; for (const x of [c, u]) { x.on('error', end); x.on('close', end); } });
  await new Promise(r => s.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${s.address().port}`, cut() { blocked = true; for (const c of open) c.destroy(); }, restore() { blocked = false; }, close() { blocked = true; for (const c of open) c.destroy(); s.close(); } }; }
