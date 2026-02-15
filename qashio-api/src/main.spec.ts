const mockCreate = jest.fn();

jest.mock('@nestjs/core', () => {
  const actual: Record<string, unknown> = jest.requireActual('@nestjs/core');
  return {
    ...actual,
    NestFactory: {
      create: mockCreate,
    },
  };
});

jest.mock('@nestjs/swagger', () => ({
  DocumentBuilder: jest.fn().mockReturnValue({
    setTitle: jest.fn().mockReturnThis(),
    setDescription: jest.fn().mockReturnThis(),
    setVersion: jest.fn().mockReturnThis(),
    build: jest.fn().mockReturnValue({}),
  }),
  SwaggerModule: {
    createDocument: jest.fn().mockReturnValue({}),
    setup: jest.fn(),
  },
}));

jest.mock('./app.module', () => ({ AppModule: class {} }));
jest.mock('./common/filters/http-exception.filter', () => ({
  HttpExceptionFilter: class {},
}));

const mockConfigService = {
  get: jest.fn().mockImplementation((key: string, defaultValue?: unknown) => {
    const config: Record<string, unknown> = {
      'kafka.broker': 'localhost:9092',
      PORT: 3000,
    };
    return config[key] ?? defaultValue;
  }),
};

const mockApp = {
  useGlobalPipes: jest.fn(),
  useGlobalFilters: jest.fn(),
  enableCors: jest.fn(),
  connectMicroservice: jest.fn(),
  startAllMicroservices: jest.fn().mockResolvedValue(undefined),
  listen: jest.fn().mockResolvedValue(undefined),
  get: jest.fn().mockReturnValue(mockConfigService),
};

describe('main.ts bootstrap', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreate.mockResolvedValue(mockApp);
  });

  it('should bootstrap the application', async () => {
    const { bootstrap } = await import('./main');
    await bootstrap();

    expect(mockCreate).toHaveBeenCalled();
    expect(mockApp.useGlobalPipes).toHaveBeenCalled();
    expect(mockApp.useGlobalFilters).toHaveBeenCalled();
    expect(mockApp.enableCors).toHaveBeenCalled();
    expect(mockApp.connectMicroservice).toHaveBeenCalled();
    expect(mockApp.startAllMicroservices).toHaveBeenCalled();
    expect(mockApp.listen).toHaveBeenCalledWith(3000);
  });
});
