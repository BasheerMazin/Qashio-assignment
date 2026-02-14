import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { EventsService, TransactionEvent } from './events.service';

@Controller()
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @EventPattern('transaction.created')
  handleTransactionCreated(@Payload() message: { value: TransactionEvent }) {
    return this.eventsService.handleTransactionCreated(message.value);
  }

  @EventPattern('transaction.updated')
  handleTransactionUpdated(@Payload() message: { value: TransactionEvent }) {
    return this.eventsService.handleTransactionUpdated(message.value);
  }
}
