import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException } from '@nestjs/common';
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

const mockRepo = {
  create: jest.fn().mockReturnValue(mockCategory),
  save: jest.fn().mockResolvedValue(mockCategory),
  find: jest.fn().mockResolvedValue([mockCategory, mockCategory2]),
  findOne: jest.fn(),
};

describe('CategoriesService', () => {
  let service: CategoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: getRepositoryToken(Category), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a category', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      const result = await service.create({ name: 'Food & Dining' });
      expect(result).toEqual(mockCategory);
      expect(mockRepo.save).toHaveBeenCalled();
    });

    it('should throw ConflictException if category exists', async () => {
      mockRepo.findOne.mockResolvedValue(mockCategory);
      await expect(service.create({ name: 'Food & Dining' })).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('findAll', () => {
    it('should return all categories sorted by name', async () => {
      const result = await service.findAll();
      expect(result).toEqual([mockCategory, mockCategory2]);
      expect(result).toHaveLength(2);
      expect(mockRepo.find).toHaveBeenCalledWith({ order: { name: 'ASC' } });
    });
  });
});
