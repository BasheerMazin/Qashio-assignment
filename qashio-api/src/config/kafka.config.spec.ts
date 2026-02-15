import { kafkaConfig } from './kafka.config';

describe('kafkaConfig', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should return KAFKA_BROKER from env', () => {
    process.env = { ...originalEnv, KAFKA_BROKER: 'kafka:29092' };
    const config = kafkaConfig();
    expect(config.kafka.broker).toBe('kafka:29092');
  });

  it('should return default broker when KAFKA_BROKER is not set', () => {
    process.env = { ...originalEnv };
    delete process.env.KAFKA_BROKER;
    const config = kafkaConfig();
    expect(config.kafka.broker).toBe('localhost:9092');
  });
});
