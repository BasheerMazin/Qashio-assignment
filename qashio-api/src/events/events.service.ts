import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Budget, BudgetPeriod } from '../budgets/budget.entity';
import { TransactionType } from '../transactions/transaction.entity';

export interface TransactionEvent {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
}

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepo: Repository<Budget>,
  ) {}

  async handleTransactionCreated(data: TransactionEvent) {
    this.logger.log(
      `Transaction created: ${data.id} | ${data.type} | ${data.amount}`,
    );

    if (data.type === TransactionType.EXPENSE) {
      await this.checkBudgets(data);
    }
  }

  async handleTransactionUpdated(data: TransactionEvent) {
    this.logger.log(
      `Transaction updated: ${data.id} | ${data.type} | ${data.amount}`,
    );

    if (data.type === TransactionType.EXPENSE) {
      await this.checkBudgets(data);
    }
  }

  private async checkBudgets(data: TransactionEvent) {
    const budgets = await this.budgetRepo.find({
      where: { categoryId: data.categoryId },
    });

    for (const budget of budgets) {
      const { start, end } = this.getPeriodRange(budget.period);

      const transactionRepo =
        this.budgetRepo.manager.getRepository('Transaction');
      const transactions = await transactionRepo.find({
        where: {
          categoryId: budget.categoryId,
          type: TransactionType.EXPENSE,
          date: Between(start, end),
        },
      });

      const currentSpending = transactions.reduce(
        (sum: number, t: { amount: number }) => sum + Number(t.amount),
        0,
      );

      if (currentSpending > Number(budget.limitAmount)) {
        this.logger.warn(
          `Budget exceeded for category ${budget.categoryId}: ` +
            `spent ${currentSpending} / limit ${budget.limitAmount} ` +
            `(${budget.period})`,
        );
      }
    }
  }

  private getPeriodRange(period: BudgetPeriod): { start: Date; end: Date } {
    const now = new Date();

    switch (period) {
      case BudgetPeriod.WEEKLY: {
        const dayOfWeek = now.getDay();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - dayOfWeek);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);
        return { start: weekStart, end: weekEnd };
      }
      case BudgetPeriod.MONTHLY: {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
          23,
          59,
          59,
          999,
        );
        return { start: monthStart, end: monthEnd };
      }
      case BudgetPeriod.YEARLY: {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        return { start: yearStart, end: yearEnd };
      }
    }
  }
}
