import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { checkDatabaseConnection, disconnectPrisma } from './db.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/health/database', async (_req, res) => {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ status: 'not_configured', message: 'DATABASE_URL is not set.' });
  }

  try {
    await checkDatabaseConnection();
    return res.json({ status: 'ok' });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    return res.status(503).json({ status: 'error', message: 'Database connection failed.' });
  }
});

const server = app.listen(port, () => {
  console.log(`Manhwa Reader API listening on port ${port}`);
});

function shutDown() {
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
}

process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
