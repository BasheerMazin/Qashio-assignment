import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import {
  Transaction,
  TransactionType,
  TransactionStatus,
} from './transaction.entity';

const mockTransaction: Partial<Transaction> = {
  id: 'uuid-1',
  amount: 49.99,
  type: TransactionType.EXPENSE,
  date: new Date('2025-06-15'),
  status: TransactionStatus.COMPLETED,
  counterparty: 'Starbucks',
  narration: 'Coffee',
  categoryId: 'cat-uuid-1',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockTransaction2: Partial<Transaction> = {
  id: 'uuid-2',
  amount: 1500,
  type: TransactionType.INCOME,
  date: new Date('2025-06-20'),
  status: TransactionStatus.COMPLETED,
  counterparty: 'Employer',
  narration: 'Salary',
  categoryId: 'cat-uuid-2',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockQueryBuilder = {
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
  getCount: jest.fn().mockResolvedValue(2),
  getMany: jest.fn().mockResolvedValue([mockTransaction, mockTransaction2]),
};

const mockRepo = {
  create: jest.fn().mockReturnValue(mockTransaction),
  save: jest.fn().mockResolvedValue(mockTransaction),
  findOne: jest.fn(),
  find: jest.fn(),
  remove: jest.fn().mockResolvedValue(undefined),
  createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
};

const mockKafkaClient = {
  connect: jest.fn().mockResolvedValue(undefined),
  emit: jest.fn(),
};

describe('TransactionsService', () => {
  let service: TransactionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: getRepositoryToken(Transaction), useValue: mockRepo },
        { provide: 'KAFKA_SERVICE', useValue: mockKafkaClient },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    jest.clearAllMocks();
  });

  describe('onModuleInit', () => {
    it('should connect the kafka client', async () => {
      await service.onModuleInit();
      expect(mockKafkaClient.connect).toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('should create a transaction and emit kafka event', async () => {
      mockRepo.save.mockResolvedValue(mockTransaction);
      mockRepo.findOne.mockResolvedValue(mockTransaction);

      const result = await service.create({
        amount: 49.99,
        type: TransactionType.EXPENSE,
        date: '2025-06-15T12:00:00Z',
        categoryId: 'cat-uuid-1',
      });

      expect(result).toEqual(mockTransaction);
      expect(mockKafkaClient.emit).toHaveBeenCalledWith('transaction.created', {
        key: mockTransaction.id,
        value: mockTransaction,
      });
    });
  });

  describe('findAll', () => {
    it('should return paginated transactions', async () => {
      const result = await service.findAll({ page: 1, limit: 10 });
      expect(result.data).toEqual([mockTransaction, mockTransaction2]);
      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
      expect(result.meta.page).toBe(1);
    });

    it('should apply all filters', async () => {
      await service.findAll({
        page: 1,
        limit: 10,
        sortBy: 'amount',
        sortOrder: 'ASC',
        category: 'cat-1',
        type: TransactionType.EXPENSE,
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        search: 'coffee',
      });

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledTimes(5);
    });

    it('should default to date sort for invalid sortBy', async () => {
      await service.findAll({
        page: 1,
        limit: 10,
        sortBy: 'invalidField',
      });

      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        'transaction.date',
        'DESC',
      );
    });
  });

  describe('findOne', () => {
    it('should return a transaction by id', async () => {
      mockRepo.findOne.mockResolvedValue(mockTransaction);
      const result = await service.findOne('uuid-1');
      expect(result).toEqual(mockTransaction);
    });

    it('should throw NotFoundException if not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a transaction and emit kafka event', async () => {
      const updated = { ...mockTransaction, amount: 59.99 };
      mockRepo.findOne.mockResolvedValue(mockTransaction);
      mockRepo.save.mockResolvedValue(updated);
      mockRepo.findOne.mockResolvedValue(updated);

      const result = await service.update('uuid-1', { amount: 59.99 });
      expect(result.amount).toBe(59.99);
      expect(mockKafkaClient.emit).toHaveBeenCalledWith('transaction.updated', {
        key: updated.id,
        value: updated,
      });
    });
  });

  describe('remove', () => {
    it('should remove a transaction', async () => {
      mockRepo.findOne.mockResolvedValue(mockTransaction);
      await service.remove('uuid-1');
      expect(mockRepo.remove).toHaveBeenCalledWith(mockTransaction);
    });
  });

  describe('getSummary', () => {
    it('should return income, expense, and net totals', async () => {
      mockRepo.find.mockResolvedValue([
        { ...mockTransaction, type: TransactionType.INCOME, amount: 100 },
        { ...mockTransaction, type: TransactionType.EXPENSE, amount: 40 },
      ]);

      const result = await service.getSummary();
      expect(result.totalIncome).toBe(100);
      expect(result.totalExpense).toBe(40);
      expect(result.net).toBe(60);
    });

    it('should filter by both startDate and endDate', async () => {
      mockRepo.find.mockResolvedValue([]);
      await service.getSummary('2025-01-01', '2025-12-31');
      expect(mockRepo.find).toHaveBeenCalled();
    });

    it('should filter by startDate only', async () => {
      mockRepo.find.mockResolvedValue([]);
      await service.getSummary('2025-01-01');
      expect(mockRepo.find).toHaveBeenCalled();
    });

    it('should filter by endDate only', async () => {
      mockRepo.find.mockResolvedValue([]);
      await service.getSummary(undefined, '2025-12-31');
      expect(mockRepo.find).toHaveBeenCalled();
    });
  });
});
