import { fileURLToPath } from 'url';
import path from 'path';
import app from './src/app.js';
import { PORT } from './src/config/env.js';
import { redisClient, ensureRedisConnected } from './src/config/redis.js';

async function startServer() {
  await ensureRedisConnected();

  app.listen(PORT, () => {
    console.log(`ParrotBack proxy server running on http://localhost:${PORT}`);
  });
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();

if (isDirectRun && !process.env.VERCEL) {
  startServer();
}

export { app, redisClient };
export default app;