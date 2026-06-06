import { pinoHttp } from 'pino-http';

import config from './config.js';

const logLevelMap: Record<string, string> = {
  development: 'debug',
  production: 'info',
  test: 'silent',
};

const logLevel = logLevelMap[config.nodeEnv] ?? 'info';
const logger = pinoHttp({ quietResLogger: true, level: logLevel });

export function getLogger(bindings: Record<string, unknown>) {
  return logger.logger.child(bindings);
}

export default logger;
