import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { TransactionType, TransactionStatus } from './transaction.entity';

const mockTransaction = {
  id: 'uuid-1',
  amount: 49.99,
  type: TransactionType.EXPENSE,
  date: new Date(),
  status: TransactionStatus.COMPLETED,
  categoryId: 'cat-1',
};

const mockTransaction2 = {
  id: 'uuid-2',
  amount: 1500,
  type: TransactionType.INCOME,
  date: new Date(),
  status: TransactionStatus.COMPLETED,
  categoryId: 'cat-2',
};

const mockPaginatedResult = {
  data: [mockTransaction, mockTransaction2],
  meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
};

const mockSummary = { totalIncome: 100, totalExpense: 40, net: 60 };

const mockService = {
  create: jest.fn().mockResolvedValue(mockTransaction),
  findAll: jest.fn().mockResolvedValue(mockPaginatedResult),
  findOne: jest.fn().mockResolvedValue(mockTransaction),
  update: jest.fn().mockResolvedValue(mockTransaction),
  remove: jest.fn().mockResolvedValue(undefined),
  getSummary: jest.fn().mockResolvedValue(mockSummary),
};

describe('TransactionsController', () => {
  let controller: TransactionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [{ provide: TransactionsService, useValue: mockService }],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a transaction', async () => {
      const dto = {
        amount: 49.99,
        type: TransactionType.EXPENSE,
        date: '2025-06-15T12:00:00Z',
        categoryId: 'cat-1',
      };
      const result = await controller.create(dto);
      expect(result).toEqual(mockTransaction);
      expect(mockService.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should return paginated transactions', async () => {
      const query = { page: 1, limit: 10 };
      const result = await controller.findAll(query);
      expect(result).toEqual(mockPaginatedResult);
      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
    });
  });

  describe('getSummary', () => {
    it('should return summary without dates', async () => {
      const result = await controller.getSummary();
      expect(result).toEqual(mockSummary);
      expect(mockService.getSummary).toHaveBeenCalledWith(undefined, undefined);
    });

    it('should return summary with date range', async () => {
      const result = await controller.getSummary('2025-01-01', '2025-12-31');
      expect(result).toEqual(mockSummary);
      expect(mockService.getSummary).toHaveBeenCalledWith(
        '2025-01-01',
        '2025-12-31',
      );
    });
  });

  describe('findOne', () => {
    it('should return a transaction by id', async () => {
      const result = await controller.findOne('uuid-1');
      expect(result).toEqual(mockTransaction);
    });
  });

  describe('update', () => {
    it('should update a transaction', async () => {
      const result = await controller.update('uuid-1', { amount: 59.99 });
      expect(result).toEqual(mockTransaction);
      expect(mockService.update).toHaveBeenCalledWith('uuid-1', {
        amount: 59.99,
      });
    });
  });

  describe('remove', () => {
    it('should delete a transaction', async () => {
      await controller.remove('uuid-1');
      expect(mockService.remove).toHaveBeenCalledWith('uuid-1');
    });
  });
});
