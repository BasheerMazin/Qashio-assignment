import { Test, TestingModule } from '@nestjs/testing';
import { BudgetsController } from './budgets.controller';
import { BudgetsService } from './budgets.service';
import { BudgetPeriod } from './budget.entity';

const mockBudget = {
  id: 'budget-1',
  limitAmount: 500,
  period: BudgetPeriod.MONTHLY,
  startDate: new Date('2025-06-01'),
  categoryId: 'cat-1',
};

const mockBudget2 = {
  id: 'budget-2',
  limitAmount: 1000,
  period: BudgetPeriod.YEARLY,
  startDate: new Date('2025-01-01'),
  categoryId: 'cat-2',
};

const mockBudgetWithSpending = { ...mockBudget, currentSpending: 150 };

const mockService = {
  create: jest.fn().mockResolvedValue(mockBudget),
  findAll: jest.fn().mockResolvedValue([mockBudget, mockBudget2]),
  findOne: jest.fn().mockResolvedValue(mockBudgetWithSpending),
};

describe('BudgetsController', () => {
  let controller: BudgetsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BudgetsController],
      providers: [{ provide: BudgetsService, useValue: mockService }],
    }).compile();

    controller = module.get<BudgetsController>(BudgetsController);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a budget', async () => {
      const dto = {
        limitAmount: 500,
        period: BudgetPeriod.MONTHLY,
        startDate: '2025-06-01',
        categoryId: 'cat-1',
      };
      const result = await controller.create(dto);
      expect(result).toEqual(mockBudget);
      expect(mockService.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should return all budgets', async () => {
      const result = await controller.findAll();
      expect(result).toEqual([mockBudget, mockBudget2]);
      expect(result).toHaveLength(2);
    });
  });

  describe('findOne', () => {
    it('should return a budget with spending', async () => {
      const result = await controller.findOne('budget-1');
      expect(result).toEqual(mockBudgetWithSpending);
      expect(result.currentSpending).toBe(150);
    });
  });
});
