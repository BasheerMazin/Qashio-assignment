import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Budget, BudgetPeriod } from './budget.entity';
import {
  Transaction,
  TransactionType,
} from '../transactions/transaction.entity';
import { CreateBudgetDto } from './dto/create-budget.dto';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepo: Repository<Budget>,
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
  ) {}

  async create(dto: CreateBudgetDto): Promise<Budget> {
    const budget = this.budgetRepo.create(dto);
    return this.budgetRepo.save(budget);
  }

  async findAll(): Promise<Budget[]> {
    return this.budgetRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const budget = await this.budgetRepo.findOne({ where: { id } });
    if (!budget) {
      throw new NotFoundException(`Budget with id "${id}" not found`);
    }

    const { start, end } = this.getPeriodRange(budget.period, budget.startDate);

    const transactions = await this.transactionRepo.find({
      where: {
        categoryId: budget.categoryId,
        type: TransactionType.EXPENSE,
        date: Between(start, end),
      },
    });

    const currentSpending = transactions.reduce(
      (sum, t) => sum + Number(t.amount),
      0,
    );

    return {
      ...budget,
      currentSpending,
    };
  }

  private getPeriodRange(
    period: BudgetPeriod,
    startDate: Date,
  ): { start: Date; end: Date } {
    const now = new Date();
    const start = new Date(startDate);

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
      default:
        return { start, end: now };
    }
  }
}
