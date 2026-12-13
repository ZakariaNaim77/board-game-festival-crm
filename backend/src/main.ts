import 'dotenv/config';
import { app } from './app.js';
import { runMigrations } from './db/migrate.js';

const PORT = Number(process.env['PORT'] ?? 3000);

async function start(): Promise<void> {
  await runMigrations();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`API running on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error('Erreur au démarrage :', error);
  process.exit(1);
});