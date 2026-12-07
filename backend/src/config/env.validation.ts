type Environment = Record<string, unknown>;

const REQUIRED_ENV_KEYS = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_NAME',
  'JWT_ACCESS_TOKEN',
  'JWT_REFRESH_TOKEN',
  'BOOKING_LOCK_TIMEOUT_MS',
] as const;

export function validateEnvironment(config: Environment): Environment {
  for (const key of REQUIRED_ENV_KEYS) {
    const value = config[key];
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }

  const port = Number(config.DB_PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error('DB_PORT must be a valid TCP port');
  }

  if (config.PORT !== undefined) {
    const applicationPort = Number(config.PORT);
    if (
      !Number.isInteger(applicationPort) ||
      applicationPort < 1 ||
      applicationPort > 65_535
    ) {
      throw new Error('PORT must be a valid TCP port');
    }
  }

  const bookingLockTimeoutMs = Number(config.BOOKING_LOCK_TIMEOUT_MS);
  if (!Number.isInteger(bookingLockTimeoutMs) || bookingLockTimeoutMs < 1) {
    throw new Error('BOOKING_LOCK_TIMEOUT_MS must be a positive integer');
  }

  return config;
}
