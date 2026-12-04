export function getRequiredEnvironment(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getEnvironment(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}
