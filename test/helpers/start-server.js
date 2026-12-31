import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const serverFile = fileURLToPath(new URL('../../server.js', import.meta.url));

export function createTempDir() {
  const dir = mkdtempSync(join(tmpdir(), 'laundry-test-'));
  return {dir, remove: () => rmSync(dir, {recursive: true, force: true, maxRetries: 5, retryDelay: 50})};
}

async function findFreePort() {
  const probe = createServer().listen(0);
  await once(probe, 'listening');
  const {port} = probe.address();
  probe.close();
  await once(probe, 'close');
  return port;
}

// Runs the real server on a free port. Never touches the shop's own shop.db.
export async function startServer(dbPath) {
  const port = await findFreePort();
  const child = spawn(process.execPath, [serverFile], {
    env: {...process.env, PORT: String(port), DB_PATH: dbPath},
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const exited = once(child, 'exit');
  await Promise.race([
    once(child.stdout, 'data'),
    exited.then(([code]) => { throw new Error('server exited early with code ' + code); }),
  ]);
  const baseUrl = 'http://localhost:' + port;

  return {
    async get(path) {
      const res = await fetch(baseUrl + path);
      return {status: res.status, data: await res.json()};
    },
    async post(path, payload) {
      const res = await fetch(baseUrl + path, {method: 'POST', body: JSON.stringify(payload)});
      return {status: res.status, data: await res.json()};
    },
    async stop() {
      child.kill();
      await exited;
    },
  };
}
