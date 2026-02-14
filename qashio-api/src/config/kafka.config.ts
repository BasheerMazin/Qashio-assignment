export const kafkaConfig = () => ({
  kafka: {
    broker: process.env.KAFKA_BROKER || 'localhost:9092',
  },
});
