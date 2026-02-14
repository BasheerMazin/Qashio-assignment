export const databaseConfig = () => ({
  database: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://postgres:password@localhost:5432/qashio_points',
  },
});
