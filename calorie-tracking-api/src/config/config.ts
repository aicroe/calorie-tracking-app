import dotenv from 'dotenv';

dotenv.config();

interface Config {
  readonly port: number;
  readonly nodeEnv: string;
  readonly mongoDbUri: string | undefined;
  readonly jwtSecret: string;
  readonly jwtExpirationTime: string;
  readonly corsOrigin: string | undefined;
}

const config: Config = {
  port: Number(process.env['PORT']) || 3000,
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  mongoDbUri: process.env['MONGODB_URI'],
  jwtSecret: process.env['JWT_SECRET'] ?? '',
  jwtExpirationTime: process.env['JTW_EXPIRATION_TIME'] ?? '15m',
  corsOrigin: process.env['CORS_ORIGIN'],
};

export default config;
