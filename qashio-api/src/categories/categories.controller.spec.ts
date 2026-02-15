import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { Category } from './category.entity';

const mockCategory: Category = {
  id: 'uuid-1',
  name: 'Food & Dining',
  createdAt: new Date(),
  transactions: [],
  budgets: [],
};

const mockCategory2: Category = {
  id: 'uuid-2',
  name: 'Transportation',
  createdAt: new Date(),
  transactions: [],
  budgets: [],
};

const mockService = {
  create: jest.fn().mockResolvedValue(mockCategory),
  findAll: jest.fn().mockResolvedValue([mockCategory, mockCategory2]),
};

describe('CategoriesController', () => {
  let controller: CategoriesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [{ provide: CategoriesService, useValue: mockService }],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a category', async () => {
      const result = await controller.create({ name: 'Food & Dining' });
      expect(result).toEqual(mockCategory);
      expect(mockService.create).toHaveBeenCalledWith({
        name: 'Food & Dining',
      });
    });
  });

  describe('findAll', () => {
    it('should return all categories', async () => {
      const result = await controller.findAll();
      expect(result).toEqual([mockCategory, mockCategory2]);
      expect(result).toHaveLength(2);
      expect(mockService.findAll).toHaveBeenCalled();
    });
  });
});
