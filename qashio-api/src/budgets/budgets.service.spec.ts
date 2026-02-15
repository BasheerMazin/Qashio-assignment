import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { BudgetsService } from './budgets.service';
import { Budget, BudgetPeriod } from './budget.entity';
import {
  Transaction,
  TransactionType,
} from '../transactions/transaction.entity';

const mockBudget: Partial<Budget> = {
  id: 'budget-uuid-1',
  limitAmount: 500,
  period: BudgetPeriod.MONTHLY,
  startDate: new Date('2025-06-01'),
  categoryId: 'cat-uuid-1',
  createdAt: new Date(),
};

const mockBudget2: Partial<Budget> = {
  id: 'budget-uuid-2',
  limitAmount: 2000,
  period: BudgetPeriod.YEARLY,
  startDate: new Date('2025-01-01'),
  categoryId: 'cat-uuid-2',
  createdAt: new Date(),
};

const mockBudgetRepo = {
  create: jest.fn().mockReturnValue(mockBudget),
  save: jest.fn().mockResolvedValue(mockBudget),
  find: jest.fn().mockResolvedValue([mockBudget, mockBudget2]),
  findOne: jest.fn(),
};

const mockTransactionRepo = {
  find: jest.fn(),
};

describe('BudgetsService', () => {
  let service: BudgetsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BudgetsService,
        { provide: getRepositoryToken(Budget), useValue: mockBudgetRepo },
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepo,
        },
      ],
    }).compile();

    service = module.get<BudgetsService>(BudgetsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a budget', async () => {
      const result = await service.create({
        limitAmount: 500,
        period: BudgetPeriod.MONTHLY,
        startDate: '2025-06-01',
        categoryId: 'cat-uuid-1',
      });
      expect(result).toEqual(mockBudget);
      expect(mockBudgetRepo.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all budgets', async () => {
      const result = await service.findAll();
      expect(result).toEqual([mockBudget, mockBudget2]);
      expect(result).toHaveLength(2);
      expect(mockBudgetRepo.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return budget with currentSpending', async () => {
      mockBudgetRepo.findOne.mockResolvedValue(mockBudget);
      mockTransactionRepo.find.mockResolvedValue([
        { amount: 100, type: TransactionType.EXPENSE },
        { amount: 50, type: TransactionType.EXPENSE },
      ]);

      const result = await service.findOne('budget-uuid-1');
      expect(result.currentSpending).toBe(150);
      expect(result.id).toBe('budget-uuid-1');
    });

    it('should throw NotFoundException if budget not found', async () => {
      mockBudgetRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return 0 spending when no transactions exist', async () => {
      mockBudgetRepo.findOne.mockResolvedValue(mockBudget);
      mockTransactionRepo.find.mockResolvedValue([]);

      const result = await service.findOne('budget-uuid-1');
      expect(result.currentSpending).toBe(0);
    });

    it('should handle weekly period budgets', async () => {
      const weeklyBudget = { ...mockBudget, period: BudgetPeriod.WEEKLY };
      mockBudgetRepo.findOne.mockResolvedValue(weeklyBudget);
      mockTransactionRepo.find.mockResolvedValue([]);

      const result = await service.findOne('budget-uuid-1');
      expect(result.currentSpending).toBe(0);
    });

    it('should handle yearly period budgets', async () => {
      const yearlyBudget = { ...mockBudget, period: BudgetPeriod.YEARLY };
      mockBudgetRepo.findOne.mockResolvedValue(yearlyBudget);
      mockTransactionRepo.find.mockResolvedValue([]);

      const result = await service.findOne('budget-uuid-1');
      expect(result.currentSpending).toBe(0);
    });
  });
});
