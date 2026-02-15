import { databaseConfig } from './database.config';

describe('databaseConfig', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return config with DATABASE_URL from env', () => {
    process.env = {
      ...originalEnv,
      DATABASE_URL: 'postgresql://user:pass@host:5432/db',
    };
    const config = databaseConfig();
    expect(config.database.url).toBe('postgresql://user:pass@host:5432/db');
  });

  it('should return default URL when DATABASE_URL is not set', () => {
    process.env = { ...originalEnv };
    delete process.env.DATABASE_URL;
    const config = databaseConfig();
    expect(config.database.url).toContain('qashio_points');
  });
});
