import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const port = Number(process.env.PORT) || 8080;
const app = createApp({
  dataDir: process.env.DATA_DIR || fileURLToPath(new URL('../data', import.meta.url)),
  proxies: Number(process.env.TRUST_PROXY) || 0,
});

app.server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  console.error(`Port ${port} is already in use. Pick another one with the PORT setting.`);
  process.exit(1);
});
app.server.listen(port, () => {
  console.log(`The game is running:\n  On this computer:  http://localhost:${port}`);
  const virtual = /vethernet|virtual|vmware|vmnet|docker|wsl|^veth|^br-/i;
  for (const [name, list] of Object.entries(networkInterfaces()))
    for (const a of virtual.test(name) ? [] : list)
      if (a.family === 'IPv4' && !a.internal) console.log(`  On the same Wi-Fi: http://${a.address}:${port}`);
});

let stopping = false;
for (const sig of ['SIGINT', 'SIGTERM'])
  process.on(sig, async () => {
    if (stopping) return;
    stopping = true;
    await app.stop();
    process.exit(0);
  });
