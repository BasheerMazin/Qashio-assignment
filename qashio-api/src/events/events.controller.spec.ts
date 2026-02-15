import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { TransactionType } from '../transactions/transaction.entity';

const mockService = {
  handleTransactionCreated: jest.fn().mockResolvedValue(undefined),
  handleTransactionUpdated: jest.fn().mockResolvedValue(undefined),
};

describe('EventsController', () => {
  let controller: EventsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [{ provide: EventsService, useValue: mockService }],
    }).compile();

    controller = module.get<EventsController>(EventsController);
    jest.clearAllMocks();
  });

  describe('handleTransactionCreated', () => {
    it('should delegate to events service', async () => {
      const event = {
        id: 'tx-1',
        amount: 50,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      };
      await controller.handleTransactionCreated({ value: event });
      expect(mockService.handleTransactionCreated).toHaveBeenCalledWith(event);
    });
  });

  describe('handleTransactionUpdated', () => {
    it('should delegate to events service', async () => {
      const event = {
        id: 'tx-1',
        amount: 60,
        type: TransactionType.EXPENSE,
        categoryId: 'cat-1',
        date: '2025-06-15',
      };
      await controller.handleTransactionUpdated({ value: event });
      expect(mockService.handleTransactionUpdated).toHaveBeenCalledWith(event);
    });
  });
});
