import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(serverDirectory, '..', '.env') });

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'development-access-secret-change-me',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'development-refresh-secret-change-me',
  adzunaAppId: process.env.ADZUNA_APP_ID,
  adzunaAppKey: process.env.ADZUNA_APP_KEY,
  greenhouseBoardTokens: (process.env.GREENHOUSE_BOARD_TOKENS || '').split(',').map((value) => value.trim()).filter(Boolean),
  vercelBlobToken: process.env.BLOB_READ_WRITE_TOKEN,
};
