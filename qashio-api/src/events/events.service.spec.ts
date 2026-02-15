import { Test, TestingModule } from '@nestjs/testing';
import { Logger } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventsService } from './events.service';
import { Budget, BudgetPeriod } from '../budgets/budget.entity';
import { TransactionType } from '../transactions/transaction.entity';

const mockBudget = {
  id: 'budget-1',
  limitAmount: 100,
  period: BudgetPeriod.MONTHLY,
  startDate: new Date('2025-06-01'),
  categoryId: 'cat-1',
};

const mockTransactionRepo = {
  find: jest.fn(),
};

const mockBudgetRepo = {
  find: jest.fn(),
  manager: {
    getRepository: jest.fn().mockReturnValue(mockTransactionRepo),
  },
};

describe('EventsService', () => {
  let service: EventsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: getRepositoryToken(Budget), useValue: mockBudgetRepo },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    jest.clearAllMocks();
  });

  describe('handleTransactionCreated', () => {
    it('should log and check budgets for expense transactions', async () => {
      mockBudgetRepo.find.mockResolvedValue([mockBudget]);
      mockTransactionRepo.find.mockResolvedValue([
        { amount: 50, type: TransactionType.EXPENSE },
      ]);

      await service.handleTransactionCreated({
        id: 'tx-1',
        amount: 50,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(mockBudgetRepo.find).toHaveBeenCalledWith({
        where: { categoryId: 'cat-1' },
      });
    });

    it('should not check budgets for income transactions', async () => {
      await service.handleTransactionCreated({
        id: 'tx-1',
        amount: 100,
        type: TransactionType.INCOME,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(mockBudgetRepo.find).not.toHaveBeenCalled();
    });

    it('should warn when budget is exceeded', async () => {
      const overBudget = { ...mockBudget, limitAmount: 50 };
      mockBudgetRepo.find.mockResolvedValue([overBudget]);
      mockTransactionRepo.find.mockResolvedValue([
        { amount: 60, type: TransactionType.EXPENSE },
      ]);

      const loggerSpy = jest
        .spyOn(Logger.prototype, 'warn')
        .mockImplementation();

      await service.handleTransactionCreated({
        id: 'tx-1',
        amount: 60,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(loggerSpy).toHaveBeenCalled();
    });
  });

  describe('handleTransactionUpdated', () => {
    it('should log and check budgets for expense transactions', async () => {
      mockBudgetRepo.find.mockResolvedValue([]);

      await service.handleTransactionUpdated({
        id: 'tx-1',
        amount: 50,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(mockBudgetRepo.find).toHaveBeenCalled();
    });

    it('should not check budgets for income transactions', async () => {
      await service.handleTransactionUpdated({
        id: 'tx-1',
        amount: 100,
        type: TransactionType.INCOME,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(mockBudgetRepo.find).not.toHaveBeenCalled();
    });
  });

  describe('budget period ranges', () => {
    it('should handle weekly budgets', async () => {
      const weeklyBudget = { ...mockBudget, period: BudgetPeriod.WEEKLY };
      mockBudgetRepo.find.mockResolvedValue([weeklyBudget]);
      mockTransactionRepo.find.mockResolvedValue([]);

      await service.handleTransactionCreated({
        id: 'tx-1',
        amount: 50,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(mockTransactionRepo.find).toHaveBeenCalled();
    });

    it('should handle yearly budgets', async () => {
      const yearlyBudget = { ...mockBudget, period: BudgetPeriod.YEARLY };
      mockBudgetRepo.find.mockResolvedValue([yearlyBudget]);
      mockTransactionRepo.find.mockResolvedValue([]);

      await service.handleTransactionCreated({
        id: 'tx-1',
        amount: 50,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      });

      expect(mockTransactionRepo.find).toHaveBeenCalled();
    });
  });
});
